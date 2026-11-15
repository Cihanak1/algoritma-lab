import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AttemptDetail,
  AttemptSummary,
  ExamMode,
  QuestionAnswerPayload,
  StructuredEvaluationResult,
  TopicPerformance,
} from '../../shared/types.js';
import { getExamById, getQuestionById } from '../../data/exams/index.js';
import { loadConfig } from '../config.js';

let dbInstance: DatabaseSync | null = null;

export function getDatabase(dbPathOverride?: string): DatabaseSync {
  if (dbInstance && !dbPathOverride) {
    return dbInstance;
  }
  const dbPath = dbPathOverride || loadConfig().sqliteDbPath;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS attempts (
      id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      mode TEXT NOT NULL,
      status TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL,
      remaining_seconds INTEGER NOT NULL,
      started_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      submitted_at TEXT,
      total_score REAL,
      max_score REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS answers (
      id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      answer_payload TEXT NOT NULL,
      earned_points REAL,
      max_points REAL,
      evaluation_json TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(attempt_id, question_id)
    );
    CREATE TABLE IF NOT EXISTS code_executions (
      id TEXT PRIMARY KEY,
      attempt_id TEXT,
      question_id TEXT NOT NULL,
      source_code TEXT NOT NULL,
      compile_success INTEGER NOT NULL,
      compile_errors_json TEXT NOT NULL,
      tests_passed INTEGER NOT NULL,
      tests_total INTEGER NOT NULL,
      pass_rate REAL NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_reviews (
      id TEXT PRIMARY KEY,
      attempt_id TEXT,
      question_id TEXT NOT NULL,
      model TEXT NOT NULL,
      provider TEXT NOT NULL,
      review_json TEXT NOT NULL,
      latency_ms INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS weak_topics (
      topic TEXT PRIMARY KEY,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      total_attempts INTEGER NOT NULL DEFAULT 0,
      last_updated TEXT NOT NULL
    );
  `);
  if (!dbPathOverride) {
    dbInstance = db;
  }
  return db;
}

export function computeRemainingSeconds(attemptRow: {
  mode: string;
  status: string;
  duration_seconds: number;
  remaining_seconds: number;
  started_at: string;
}): number {
  if (attemptRow.mode === 'study') return 0;
  if (attemptRow.status === 'completed') return attemptRow.remaining_seconds;
  const elapsed = Math.floor((Date.now() - Date.parse(attemptRow.started_at)) / 1000);
  return Math.max(0, attemptRow.duration_seconds - elapsed);
}

export function createAttemptRecord(
  db: DatabaseSync,
  examId: string,
  mode: ExamMode,
  durationMinutes = 60,
): AttemptSummary {
  const exam = getExamById(examId);
  if (!exam) {
    throw new Error(`Sınav bulunamadı: ${examId}`);
  }
  const id = `att_${examId}_${mode}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const durationSeconds = mode === 'exam' ? durationMinutes * 60 : 0;

  db.prepare(
    `INSERT INTO attempts (id, exam_id, mode, status, duration_seconds, remaining_seconds, started_at, updated_at, submitted_at, total_score, max_score)
     VALUES (?, ?, ?, 'in_progress', ?, ?, ?, ?, NULL, NULL, ?)`,
  ).run(id, examId, mode, durationSeconds, durationSeconds, now, now, exam.totalPoints);

  // Seed starter code for c_coding questions only if empty? Better: keep answers clean until student edits
  return {
    id,
    examId,
    mode,
    status: 'in_progress',
    durationSeconds,
    remainingSeconds: durationSeconds,
    startedAt: now,
    updatedAt: now,
    submittedAt: null,
    totalScore: null,
    maxScore: exam.totalPoints,
    answeredCount: 0,
    totalQuestions: exam.questions.length,
  };
}

export function ensureAttemptRecord(
  db: DatabaseSync,
  attemptId: string,
  fallbackQuestionId?: string,
): void {
  const existing = db.prepare(`SELECT id FROM attempts WHERE id = ?`).get(attemptId);
  if (existing) return;

  let examId: string | undefined;
  let mode: ExamMode = 'exam';
  let startedMs = Date.now();

  const structured = attemptId.match(/^att_([a-z0-9-]+)_(exam|study)_(\d+)_[a-z0-9]+$/i);
  if (structured) {
    examId = structured[1];
    mode = structured[2].toLowerCase() === 'study' ? 'study' : 'exam';
    startedMs = Number(structured[3]) || Date.now();
  } else if (fallbackQuestionId && /^att_\d+_[a-z0-9]+$/i.test(attemptId)) {
    examId = getQuestionById(fallbackQuestionId)?.examId;
  }

  if (!examId) return;
  const exam = getExamById(examId);
  if (!exam) return;

  const durationSeconds = mode === 'exam' ? exam.defaultDurationMinutes * 60 : 0;
  const elapsed = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
  const remainingSeconds = mode === 'exam' ? Math.max(1, durationSeconds - elapsed) : 0;
  const startedAt = new Date(startedMs).toISOString();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT OR IGNORE INTO attempts (id, exam_id, mode, status, duration_seconds, remaining_seconds, started_at, updated_at, submitted_at, total_score, max_score)
     VALUES (?, ?, ?, 'in_progress', ?, ?, ?, ?, NULL, NULL, ?)`,
  ).run(attemptId, examId, mode, durationSeconds, remainingSeconds, startedAt, now, exam.totalPoints);
}

function isAnswerPopulated(payload: QuestionAnswerPayload): boolean {
  if (payload.selectedOptionId) return true;
  if (payload.outputText && payload.outputText.trim().length > 0) return true;
  if (payload.algorithmText && payload.algorithmText.trim().length > 0) return true;
  if (payload.flowchart && payload.flowchart.nodes.length > 0) return true;
  if (payload.code && payload.code.trim().length > 0) return true;
  return false;
}

export function listAttempts(db: DatabaseSync): AttemptSummary[] {
  const rows = db
    .prepare(`SELECT * FROM attempts ORDER BY started_at DESC LIMIT 50`)
    .all() as Array<{
    id: string;
    exam_id: string;
    mode: ExamMode;
    status: 'in_progress' | 'completed';
    duration_seconds: number;
    remaining_seconds: number;
    started_at: string;
    updated_at: string;
    submitted_at: string | null;
    total_score: number | null;
    max_score: number;
  }>;

  return rows.map((row) => {
    const exam = getExamById(row.exam_id);
    const ansRows = db
      .prepare(`SELECT answer_payload FROM answers WHERE attempt_id = ?`)
      .all(row.id) as Array<{ answer_payload: string }>;
    let answeredCount = 0;
    for (const a of ansRows) {
      try {
        if (isAnswerPopulated(JSON.parse(a.answer_payload) as QuestionAnswerPayload)) {
          answeredCount++;
        }
      } catch {
        // ignore invalid json
      }
    }
    return {
      id: row.id,
      examId: row.exam_id,
      mode: row.mode,
      status: row.status,
      durationSeconds: row.duration_seconds,
      remainingSeconds: computeRemainingSeconds(row),
      startedAt: row.started_at,
      updatedAt: row.updated_at,
      submittedAt: row.submitted_at,
      totalScore: row.total_score,
      maxScore: row.max_score,
      answeredCount,
      totalQuestions: exam?.questions.length ?? 11,
    };
  });
}

export function getAttemptDetail(db: DatabaseSync, attemptId: string): AttemptDetail | null {
  const row = db.prepare(`SELECT * FROM attempts WHERE id = ?`).get(attemptId) as
    | {
        id: string;
        exam_id: string;
        mode: ExamMode;
        status: 'in_progress' | 'completed';
        duration_seconds: number;
        remaining_seconds: number;
        started_at: string;
        updated_at: string;
        submitted_at: string | null;
        total_score: number | null;
        max_score: number;
      }
    | undefined;

  if (!row) return null;
  const exam = getExamById(row.exam_id);
  const ansRows = db
    .prepare(`SELECT question_id, answer_payload, evaluation_json FROM answers WHERE attempt_id = ?`)
    .all(attemptId) as Array<{
    question_id: string;
    answer_payload: string;
    evaluation_json: string | null;
  }>;

  const answers: Record<string, QuestionAnswerPayload> = {};
  const evaluations: Record<string, StructuredEvaluationResult> = {};
  let answeredCount = 0;

  for (const a of ansRows) {
    try {
      const parsed = JSON.parse(a.answer_payload) as QuestionAnswerPayload;
      answers[a.question_id] = parsed;
      if (isAnswerPopulated(parsed)) answeredCount++;
    } catch {
      // ignore
    }
    if (a.evaluation_json) {
      try {
        evaluations[a.question_id] = JSON.parse(a.evaluation_json) as StructuredEvaluationResult;
      } catch {
        // ignore
      }
    }
  }

  const topicMap = new Map<string, { earned: number; max: number }>();
  if (exam) {
    for (const q of exam.questions) {
      const ev = evaluations[q.id];
      const curr = topicMap.get(q.topic) ?? { earned: 0, max: 0 };
      curr.max += q.points;
      curr.earned += ev ? ev.earnedPoints : 0;
      topicMap.set(q.topic, curr);
    }
  }

  const topicPerformance: TopicPerformance[] = Array.from(topicMap.entries()).map(([topic, val]) => ({
    topic,
    earnedPoints: Math.round(val.earned * 100) / 100,
    maxPoints: val.max,
    percentage: val.max > 0 ? Math.round((val.earned / val.max) * 100) : 0,
  }));

  return {
    attempt: {
      id: row.id,
      examId: row.exam_id,
      mode: row.mode,
      status: row.status,
      durationSeconds: row.duration_seconds,
      remainingSeconds: computeRemainingSeconds(row),
      startedAt: row.started_at,
      updatedAt: row.updated_at,
      submittedAt: row.submitted_at,
      totalScore: row.total_score,
      maxScore: row.max_score,
      answeredCount,
      totalQuestions: exam?.questions.length ?? 11,
    },
    answers,
    evaluations,
    topicPerformance,
  };
}

export function upsertAnswer(
  db: DatabaseSync,
  attemptId: string,
  questionId: string,
  payload: QuestionAnswerPayload,
  remainingSeconds?: number,
): void {
  const now = new Date().toISOString();
  const id = `${attemptId}_${questionId}`;
  db.prepare(
    `INSERT INTO answers (id, attempt_id, question_id, answer_payload, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(attempt_id, question_id) DO UPDATE SET
       evaluation_json = CASE WHEN answers.answer_payload = excluded.answer_payload THEN answers.evaluation_json ELSE NULL END,
       answer_payload = excluded.answer_payload,
       updated_at = excluded.updated_at`,
  ).run(id, attemptId, questionId, JSON.stringify(payload), now);

  if (typeof remainingSeconds === 'number') {
    db.prepare(`UPDATE attempts SET remaining_seconds = ?, updated_at = ? WHERE id = ?`).run(
      remainingSeconds,
      now,
      attemptId,
    );
  } else {
    db.prepare(`UPDATE attempts SET updated_at = ? WHERE id = ?`).run(now, attemptId);
  }
}

export function saveQuestionEvaluation(
  db: DatabaseSync,
  attemptId: string,
  evaluation: StructuredEvaluationResult,
): void {
  const now = new Date().toISOString();
  const id = `${attemptId}_${evaluation.questionId}`;
  db.prepare(
    `INSERT INTO answers (id, attempt_id, question_id, answer_payload, earned_points, max_points, evaluation_json, updated_at)
     VALUES (?, ?, ?, '{}', ?, ?, ?, ?)
     ON CONFLICT(attempt_id, question_id) DO UPDATE SET
       earned_points = excluded.earned_points,
       max_points = excluded.max_points,
       evaluation_json = excluded.evaluation_json,
       updated_at = excluded.updated_at`,
  ).run(
    id,
    attemptId,
    evaluation.questionId,
    evaluation.earnedPoints,
    evaluation.maxPoints,
    JSON.stringify(evaluation),
    now,
  );
}

export function recordCodeExecution(
  db: DatabaseSync,
  attemptId: string | null,
  questionId: string,
  sourceCode: string,
  evaluation: StructuredEvaluationResult,
): void {
  const id = `exec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  db.prepare(
    `INSERT INTO code_executions (id, attempt_id, question_id, source_code, compile_success, compile_errors_json, tests_passed, tests_total, pass_rate, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    attemptId,
    questionId,
    sourceCode,
    evaluation.compile?.success ? 1 : 0,
    JSON.stringify(evaluation.compile?.errors ?? []),
    evaluation.tests?.passed ?? 0,
    evaluation.tests?.total ?? 0,
    evaluation.tests?.passRate ?? 0,
    new Date().toISOString(),
  );
}

export function recordAiReview(
  db: DatabaseSync,
  attemptId: string | null,
  questionId: string,
  evaluation: StructuredEvaluationResult,
  latencyMs: number,
): void {
  const id = `air_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  db.prepare(
    `INSERT INTO ai_reviews (id, attempt_id, question_id, model, provider, review_json, latency_ms, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    attemptId,
    questionId,
    evaluation.aiReview.model,
    evaluation.aiReview.provider,
    JSON.stringify(evaluation.aiReview),
    latencyMs,
    new Date().toISOString(),
  );
}

export function recordWeakTopic(db: DatabaseSync, topic: string, isCorrect: boolean): void {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO weak_topics (topic, wrong_count, total_attempts, last_updated)
     VALUES (?, ?, 1, ?)
     ON CONFLICT(topic) DO UPDATE SET
       wrong_count = wrong_count + excluded.wrong_count,
       total_attempts = total_attempts + 1,
       last_updated = excluded.last_updated`,
  ).run(topic, isCorrect ? 0 : 1, now);
}

export function listWeakTopics(
  db: DatabaseSync,
): Array<{ topic: string; wrongCount: number; totalAttempts: number; lastUpdated: string }> {
  const rows = db
    .prepare(
      `SELECT topic, wrong_count, total_attempts, last_updated
       FROM weak_topics
       WHERE wrong_count > 0
       ORDER BY wrong_count DESC, last_updated DESC
       LIMIT 15`,
    )
    .all() as Array<{
    topic: string;
    wrong_count: number;
    total_attempts: number;
    last_updated: string;
  }>;

  return rows.map((r) => ({
    topic: r.topic,
    wrongCount: r.wrong_count,
    totalAttempts: r.total_attempts,
    lastUpdated: r.last_updated,
  }));
}

export function markAttemptCompleted(
  db: DatabaseSync,
  attemptId: string,
  totalScore: number,
  remainingSeconds: number,
): void {
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE attempts
     SET status = 'completed', total_score = ?, remaining_seconds = ?, submitted_at = ?, updated_at = ?
     WHERE id = ?`,
  ).run(Math.round(totalScore * 100) / 100, remainingSeconds, now, now, attemptId);
}
