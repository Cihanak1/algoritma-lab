import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import {
  AskAssistantRequestSchema,
  CreateAttemptRequestSchema,
  EvaluateQuestionRequestSchema,
  RunCodeRequestSchema,
  SaveAnswerRequestSchema,
} from '../shared/schemas.js';
import type { ExamDefinition, Question, SystemHealthStatus } from '../shared/types.js';
import { EXAMS, getExamById, getQuestionById } from '../data/exams/index.js';
import { loadConfig } from './config.js';
import { probeCompiler } from './sandbox/cSandbox.js';
import { askQuestionAssistant, probeEvrenConnection } from './ai/evrenClient.js';
import { evaluateCodingSubmission, evaluateQuestionAnswer } from './evaluator/hybridEvaluator.js';
import {
  createAttemptRecord,
  ensureAttemptRecord,
  getAttemptDetail,
  getDatabase,
  listAttempts,
  listWeakTopics,
  markAttemptCompleted,
  recordAiReview,
  recordCodeExecution,
  recordWeakTopic,
  saveQuestionEvaluation,
  upsertAnswer,
} from './db/database.js';

export function sanitizeQuestionForActiveExam(q: Question): Partial<Question> & Pick<Question, 'id' | 'examId' | 'groupNumber' | 'subLabel' | 'type' | 'topic' | 'difficulty' | 'points' | 'title' | 'prompt' | 'pdfCompetencyMatch' | 'evaluationMethod' | 'rubric'> {
  return {
    id: q.id,
    examId: q.examId,
    groupNumber: q.groupNumber,
    subLabel: q.subLabel,
    type: q.type,
    topic: q.topic,
    difficulty: q.difficulty,
    points: q.points,
    title: q.title,
    prompt: q.prompt,
    givenCode: q.givenCode,
    starterCode: q.starterCode,
    options: q.options,
    pdfCompetencyMatch: q.pdfCompetencyMatch,
    evaluationMethod: q.evaluationMethod,
    rubric: q.rubric,
    testCases: q.testCases?.filter((t) => !t.isHidden).slice(0, 2),
    flowchartTask: q.flowchartTask
      ? {
          initialNodes: q.flowchartTask.initialNodes,
          initialEdges: q.flowchartTask.initialEdges,
          requiredConcepts: [],
          expectedLoop: q.flowchartTask.expectedLoop,
          expectedDecisionCount: q.flowchartTask.expectedDecisionCount,
          referenceFlowchart: { nodes: [], edges: [] },
        }
      : undefined,
  };
}

export function createApp(options?: { db?: DatabaseSync; gccPathOverride?: string }) {
  const app = express();
  const db = options?.db ?? getDatabase();
  const cfg = loadConfig();

  app.use(cors());
  app.use(express.json({ limit: '150kb' }));

  // Simple in-memory rate limit for code execution / evaluation routes
  const hits = new Map<string, number[]>();
  const rateLimit = (maxPerMinute: number): express.RequestHandler => (req, res, next) => {
    const key = req.ip || 'local';
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= maxPerMinute) {
      res.status(429).json({ error: 'Çok fazla istek gönderildi; lütfen kısa bir süre bekleyin.' });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };

  app.get('/api/health', async (_req, res) => {
    const [compiler, evren] = await Promise.all([
      probeCompiler(options?.gccPathOverride),
      probeEvrenConnection(),
    ]);
    const health: SystemHealthStatus = {
      compilerAvailable: compiler.available,
      compilerVersion: compiler.version,
      evrenConfigured: evren.configured,
      evrenPrimaryModel: cfg.evrenModel,
      evrenFallbackModel: cfg.evrenFallbackModel,
      evrenConnectionVerified: evren.connectionVerified,
      evrenStatusMessage: evren.message,
    };
    res.json(health);
  });

  app.get('/api/exams', (_req, res) => {
    const summaries = EXAMS.map((exam: ExamDefinition) => ({
      id: exam.id,
      code: exam.code,
      title: exam.title,
      subtitle: exam.subtitle,
      difficulty: exam.difficulty,
      defaultDurationMinutes: exam.defaultDurationMinutes,
      totalPoints: exam.totalPoints,
      description: exam.description,
      pdfAlignmentNotes: exam.pdfAlignmentNotes,
      questionCount: exam.questions.length,
    }));
    res.json({ exams: summaries });
  });

  app.get('/api/attempts', (_req, res) => {
    const attempts = listAttempts(db);
    const weakTopics = listWeakTopics(db);
    res.json({ attempts, weakTopics });
  });

  app.post('/api/attempts', (req, res) => {
    const parsed = CreateAttemptRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Geçersiz oturum başlatma isteği.' });
      return;
    }
    const exam = getExamById(parsed.data.examId);
    if (!exam) {
      res.status(404).json({ error: 'İstenen sınav bulunamadı.' });
      return;
    }
    const attempt = createAttemptRecord(
      db,
      parsed.data.examId,
      parsed.data.mode,
      parsed.data.durationMinutes ?? exam.defaultDurationMinutes,
    );
    res.status(201).json({ attempt });
  });

  app.get('/api/attempts/:attemptId', async (req, res) => {
    const attemptId = String(req.params.attemptId);
    ensureAttemptRecord(db, attemptId);
    const detail = getAttemptDetail(db, attemptId);
    if (!detail) {
      res.status(404).json({ error: 'Sınav oturumu bulunamadı.' });
      return;
    }
    const exam = getExamById(detail.attempt.examId);
    if (!exam) {
      res.status(404).json({ error: 'Sınav tanımı bulunamadı.' });
      return;
    }

    // If exam mode timer expired while in_progress, auto-submit on server
    if (
      detail.attempt.mode === 'exam' &&
      detail.attempt.status === 'in_progress' &&
      detail.attempt.remainingSeconds <= 0
    ) {
      const completed = await finalizeAttemptSubmission(
        db,
        exam,
        detail.attempt.id,
        options?.gccPathOverride,
      );
      res.json({
        ...completed,
        exam: { ...exam, questions: exam.questions },
      });
      return;
    }

    const shouldRedactAnswers =
      detail.attempt.mode === 'exam' && detail.attempt.status === 'in_progress';

    res.json({
      ...detail,
      exam: {
        ...exam,
        questions: shouldRedactAnswers
          ? exam.questions.map(sanitizeQuestionForActiveExam)
          : exam.questions,
      },
    });
  });

  app.put('/api/attempts/:attemptId/answers', (req, res) => {
    const attemptId = String(req.params.attemptId);
    const parsed = SaveAnswerRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Geçersiz yanıt biçimi.' });
      return;
    }
    ensureAttemptRecord(db, attemptId, parsed.data.questionId);
    const detail = getAttemptDetail(db, attemptId);
    if (!detail) {
      res.status(404).json({ error: 'Sınav oturumu bulunamadı.' });
      return;
    }
    if (detail.attempt.status === 'completed') {
      res.status(409).json({ error: 'Tamamlanmış sınav oturumunda değişiklik yapılamaz.' });
      return;
    }
    const question = getQuestionById(parsed.data.questionId);
    if (!question || question.examId !== detail.attempt.examId) {
      res.status(404).json({ error: 'Soru bu sınava ait değil.' });
      return;
    }

    upsertAnswer(
      db,
      detail.attempt.id,
      parsed.data.questionId,
      parsed.data.answer,
      parsed.data.remainingSeconds,
    );
    res.json({ ok: true, updatedAt: new Date().toISOString() });
  });

  app.post('/api/code/run', rateLimit(60), async (req, res) => {
    const parsed = RunCodeRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Geçersiz kod çalıştırma isteği.' });
      return;
    }
    const question = getQuestionById(parsed.data.questionId);
    if (!question || question.type !== 'c_coding') {
      res.status(404).json({ error: 'Kodlama sorusu bulunamadı.' });
      return;
    }

    const { result, latencyMs, customRunOutput } = await evaluateCodingSubmission(
      question,
      { code: parsed.data.code },
      {
        skipAi: !parsed.data.includeAiReview,
        gccPathOverride: options?.gccPathOverride,
        customInput: parsed.data.customInput,
      },
    );

    if (parsed.data.attemptId) {
      ensureAttemptRecord(db, parsed.data.attemptId, question.id);
      upsertAnswer(db, parsed.data.attemptId, question.id, { code: parsed.data.code });
      saveQuestionEvaluation(db, parsed.data.attemptId, result);
    }
    recordCodeExecution(
      db,
      parsed.data.attemptId ?? null,
      question.id,
      parsed.data.code,
      result,
    );
    if (parsed.data.includeAiReview) {
      recordAiReview(db, parsed.data.attemptId ?? null, question.id, result, latencyMs);
    }

    res.json({
      evaluation: result,
      customRunOutput,
    });
  });

  app.post('/api/study/evaluate', rateLimit(60), async (req, res) => {
    const parsed = EvaluateQuestionRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Geçersiz çalışma modu değerlendirme isteği.' });
      return;
    }
    const question = getQuestionById(parsed.data.questionId);
    if (!question) {
      res.status(404).json({ error: 'Soru bulunamadı.' });
      return;
    }

    const { result, latencyMs } = await evaluateQuestionAnswer(question, parsed.data.answer, {
      gccPathOverride: options?.gccPathOverride,
    });

    if (parsed.data.attemptId) {
      ensureAttemptRecord(db, parsed.data.attemptId, question.id);
      upsertAnswer(db, parsed.data.attemptId, question.id, parsed.data.answer);
      saveQuestionEvaluation(db, parsed.data.attemptId, result);
      if (question.type === 'c_coding' && parsed.data.answer.code) {
        recordCodeExecution(db, parsed.data.attemptId, question.id, parsed.data.answer.code, result);
      }
      if (question.type === 'c_coding' || question.type === 'algorithm_flowchart') {
        recordAiReview(db, parsed.data.attemptId, question.id, result, latencyMs);
      }
    }
    recordWeakTopic(db, question.topic, result.isCorrect);

    res.json({ evaluation: result });
  });

  app.post('/api/attempts/:attemptId/submit', rateLimit(30), async (req, res) => {
    const attemptId = String(req.params.attemptId);
    const bodyAnswers = (req.body as { answers?: Record<string, unknown> })?.answers;
    const firstAnswerQid =
      bodyAnswers && typeof bodyAnswers === 'object' ? Object.keys(bodyAnswers)[0] : undefined;
    ensureAttemptRecord(db, attemptId, firstAnswerQid);
    const detail = getAttemptDetail(db, attemptId);
    if (!detail) {
      res.status(404).json({ error: 'Sınav oturumu bulunamadı.' });
      return;
    }
    const exam = getExamById(detail.attempt.examId);
    if (!exam) {
      res.status(404).json({ error: 'Sınav bulunamadı.' });
      return;
    }
    if (detail.attempt.status === 'completed') {
      res.json({
        ...detail,
        exam,
      });
      return;
    }

    // Optional final answers batch included in submit body
    if (bodyAnswers && typeof bodyAnswers === 'object') {
      for (const [qId, ans] of Object.entries(bodyAnswers)) {
        const q = getQuestionById(qId);
        if (q && q.examId === exam.id) {
          upsertAnswer(db, detail.attempt.id, qId, ans as Record<string, unknown>);
        }
      }
    }

    const completed = await finalizeAttemptSubmission(
      db,
      exam,
      detail.attempt.id,
      options?.gccPathOverride,
    );
    res.json({
      ...completed,
      exam,
    });
  });

  app.post('/api/assistant/ask', rateLimit(60), async (req, res) => {
    const parsed = AskAssistantRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Geçersiz asistan sorusu isteği.' });
      return;
    }
    const question = getQuestionById(parsed.data.questionId);
    if (!question) {
      res.status(404).json({ error: 'İlgili soru bulunamadı.' });
      return;
    }

    const result = await askQuestionAssistant({
      question,
      mode: parsed.data.mode,
      userQuestion: parsed.data.userQuestion,
      answer: parsed.data.answer,
      history: parsed.data.history,
    });
    res.json(result);
  });

  // Serve built client static assets if dist exists
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

async function finalizeAttemptSubmission(
  db: DatabaseSync,
  exam: ExamDefinition,
  attemptId: string,
  gccPathOverride?: string,
) {
  const detail = getAttemptDetail(db, attemptId);
  if (!detail) {
    throw new Error('Oturum bulunamadı');
  }

  const evaluatedItems = await Promise.all(
    exam.questions.map(async (q) => {
      const answer = detail.answers[q.id] ?? {};
      const existingEval = detail.evaluations[q.id];
      if (existingEval) {
        return { q, answer, result: existingEval, latencyMs: 0, reused: true };
      }
      const { result, latencyMs } = await evaluateQuestionAnswer(q, answer, {
        gccPathOverride,
      });
      return { q, answer, result, latencyMs, reused: false };
    }),
  );

  let totalScore = 0;
  for (const { q, answer, result, latencyMs, reused } of evaluatedItems) {
    saveQuestionEvaluation(db, attemptId, result);
    if (!reused) {
      if (q.type === 'c_coding' && answer.code) {
        recordCodeExecution(db, attemptId, q.id, answer.code, result);
      }
      if (q.type === 'c_coding' || q.type === 'algorithm_flowchart') {
        recordAiReview(db, attemptId, result.questionId, result, latencyMs);
      }
    }
    recordWeakTopic(db, q.topic, result.isCorrect);
    totalScore += result.earnedPoints;
  }

  markAttemptCompleted(db, attemptId, totalScore, detail.attempt.remainingSeconds);
  const finalDetail = getAttemptDetail(db, attemptId);
  if (!finalDetail) {
    throw new Error('Sonuç okunamadı');
  }
  return finalDetail;
}
