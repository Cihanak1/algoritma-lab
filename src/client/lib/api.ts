import type {
  AskAssistantResponse,
  AssistantChatTurn,
  AttemptDetail,
  AttemptSummary,
  ExamDefinition,
  ExamDifficulty,
  ExamMode,
  QuestionAnswerPayload,
  StructuredEvaluationResult,
  SystemHealthStatus,
} from '../../shared/types.js';

export interface ExamSummaryDto {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  difficulty: ExamDifficulty;
  defaultDurationMinutes: number;
  totalPoints: number;
  description: string;
  pdfAlignmentNotes: string;
  questionCount: number;
}

export interface WeakTopicDto {
  topic: string;
  wrongCount: number;
  totalAttempts: number;
  lastUpdated: string;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    let message = `İstek başarısız (HTTP ${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody?.error) message = errBody.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getHealth: () => fetchJson<SystemHealthStatus>('/api/health'),
  getExams: () => fetchJson<{ exams: ExamSummaryDto[] }>('/api/exams'),
  getAttempts: () =>
    fetchJson<{ attempts: AttemptSummary[]; weakTopics: WeakTopicDto[] }>('/api/attempts'),
  createAttempt: (examId: string, mode: ExamMode, durationMinutes?: number) =>
    fetchJson<{ attempt: AttemptSummary }>('/api/attempts', {
      method: 'POST',
      body: JSON.stringify({ examId, mode, durationMinutes }),
    }),
  getAttemptDetail: (attemptId: string) =>
    fetchJson<AttemptDetail & { exam: ExamDefinition }>(`/api/attempts/${encodeURIComponent(attemptId)}`),
  saveAnswer: (
    attemptId: string,
    questionId: string,
    answer: QuestionAnswerPayload,
    remainingSeconds?: number,
  ) =>
    fetchJson<{ ok: boolean; updatedAt: string }>(
      `/api/attempts/${encodeURIComponent(attemptId)}/answers`,
      {
        method: 'PUT',
        body: JSON.stringify({ questionId, answer, remainingSeconds }),
      },
    ),
  runCode: (payload: {
    questionId: string;
    code: string;
    attemptId?: string;
    customInput?: string;
    includeAiReview?: boolean;
  }) =>
    fetchJson<{
      evaluation: StructuredEvaluationResult;
      customRunOutput?: {
        stdout: string;
        stderr: string;
        timedOut: boolean;
        exitCode: number | null;
      };
    }>('/api/code/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  evaluateStudyQuestion: (payload: {
    questionId: string;
    answer: QuestionAnswerPayload;
    attemptId?: string;
  }) =>
    fetchJson<{ evaluation: StructuredEvaluationResult }>('/api/study/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitAttempt: (attemptId: string, answers?: Record<string, QuestionAnswerPayload>) =>
    fetchJson<AttemptDetail & { exam: ExamDefinition }>(
      `/api/attempts/${encodeURIComponent(attemptId)}/submit`,
      {
        method: 'POST',
        body: JSON.stringify({ answers }),
      },
    ),
  askAssistant: (payload: {
    questionId: string;
    mode: ExamMode;
    userQuestion: string;
    answer?: QuestionAnswerPayload;
    history?: AssistantChatTurn[];
  }) =>
    fetchJson<AskAssistantResponse>('/api/assistant/ask', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
