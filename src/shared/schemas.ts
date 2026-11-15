import { z } from 'zod';

export const ExamModeSchema = z.enum(['exam', 'study']);

export const FlowchartNodeSchema = z.object({
  id: z.string().min(1).max(64),
  kind: z.enum(['start', 'end', 'io', 'process', 'decision']),
  label: z.string().max(240),
  x: z.number().finite(),
  y: z.number().finite(),
});

export const FlowchartEdgeSchema = z.object({
  id: z.string().min(1).max(64),
  from: z.string().min(1).max(64),
  to: z.string().min(1).max(64),
  label: z.enum(['E', 'H', '']).optional(),
});

export const FlowchartDataSchema = z.object({
  nodes: z.array(FlowchartNodeSchema).max(40),
  edges: z.array(FlowchartEdgeSchema).max(80),
});

export const QuestionAnswerPayloadSchema = z.object({
  selectedOptionId: z.enum(['a', 'b', 'c', 'd', 'e']).optional(),
  outputText: z.string().max(4000).optional(),
  algorithmText: z.string().max(12000).optional(),
  flowchart: FlowchartDataSchema.optional(),
  code: z.string().max(25000).optional(),
  flagged: z.boolean().optional(),
});

export const CreateAttemptRequestSchema = z.object({
  examId: z.string().min(1).max(64),
  mode: ExamModeSchema,
  durationMinutes: z.number().int().min(5).max(180).optional(),
});

export const SaveAnswerRequestSchema = z.object({
  questionId: z.string().min(1).max(64),
  answer: QuestionAnswerPayloadSchema,
  remainingSeconds: z.number().int().min(0).max(10800).optional(),
});

export const RunCodeRequestSchema = z.object({
  questionId: z.string().min(1).max(64),
  code: z.string().min(1).max(25000),
  attemptId: z.string().min(1).max(128).optional(),
  customInput: z.string().max(4000).optional(),
  includeAiReview: z.boolean().optional(),
});

export const EvaluateQuestionRequestSchema = z.object({
  questionId: z.string().min(1).max(64),
  answer: QuestionAnswerPayloadSchema,
  attemptId: z.string().min(1).max(128).optional(),
});

export const EvrenModelReviewSchema = z.object({
  strengths: z.array(z.string().max(500)).max(8),
  issues: z.array(z.string().max(500)).max(8),
  suggestions: z.array(z.string().max(500)).max(8),
  needsReview: z.boolean().default(false),
  logicScoreRatio: z.number().min(0).max(1).optional(),
});

export const AIReviewSchema = z.object({
  model: z.string(),
  provider: z.enum(['evren', 'local-deterministic-fallback']),
  connectionVerified: z.boolean(),
  strengths: z.array(z.string()),
  issues: z.array(z.string()),
  suggestions: z.array(z.string()),
  needsReview: z.boolean(),
  warningMessage: z.string().optional(),
});

export const StructuredEvaluationSchema = z.object({
  questionId: z.string(),
  questionType: z.enum([
    'multiple_choice',
    'code_output',
    'algorithm_flowchart',
    'c_coding',
  ]),
  earnedPoints: z.number().min(0),
  maxPoints: z.number().positive(),
  isCorrect: z.boolean(),
  compile: z
    .object({
      available: z.boolean(),
      success: z.boolean(),
      errors: z.array(
        z.object({
          line: z.number().nullable(),
          column: z.number().nullable(),
          severity: z.enum(['error', 'warning']),
          rawMessage: z.string(),
          turkishExplanation: z.string(),
        }),
      ),
      compilerError: z.string().optional(),
    })
    .optional(),
  tests: z
    .object({
      passed: z.number().int().min(0),
      total: z.number().int().min(0),
      passRate: z.number().min(0).max(100),
      details: z.array(
        z.object({
          testCaseId: z.string(),
          name: z.string(),
          category: z.enum([
            'normal',
            'boundary',
            'negative_zero',
            'equal_values',
            'edge',
          ]),
          passed: z.boolean(),
          timedOut: z.boolean(),
          inputPreview: z.string(),
          expectedOutputPreview: z.string(),
          actualOutput: z.string(),
          exitCode: z.number().nullable(),
          reason: z.string().optional(),
        }),
      ),
    })
    .optional(),
  rubric: z.object({
    earned: z.number().min(0),
    maximum: z.number().positive(),
    breakdown: z.array(
      z.object({
        rubricId: z.string(),
        label: z.string(),
        earned: z.number().min(0),
        maximum: z.number().positive(),
        rationale: z.string(),
      }),
    ),
  }),
  aiReview: AIReviewSchema,
  flowchartCheck: z
    .object({
      hasStart: z.boolean(),
      hasEnd: z.boolean(),
      disconnectedNodeIds: z.array(z.string()),
      decisionsMissingBranches: z.array(z.string()),
      hasReachablePathToEnd: z.boolean(),
      hasLoopBackEdge: z.boolean(),
      passedChecks: z.number().int().min(0),
      totalChecks: z.number().int().positive(),
      notes: z.array(z.string()),
    })
    .optional(),
  errorAnalysis: z.string(),
  solutionLogic: z.string(),
});

export const AskAssistantRequestSchema = z.object({
  questionId: z.string().min(1).max(64),
  mode: ExamModeSchema,
  userQuestion: z.string().min(2).max(1000),
  answer: QuestionAnswerPayloadSchema.optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      }),
    )
    .max(8)
    .optional(),
});
