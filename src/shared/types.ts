export type ExamMode = 'exam' | 'study';

export type QuestionType =
  | 'multiple_choice'
  | 'code_output'
  | 'algorithm_flowchart'
  | 'c_coding';

export type ExamDifficulty =
  | 'Orta (Orijinal Sınav Ayarı)'
  | 'Orta (Farklı Örüntüler)'
  | 'Orta-Üst (Muhakeme Odaklı)'
  | 'İleri-Orta (Güçlü Çeldiricili)'
  | 'Zor (Final Prova)';

export type RubricCategory =
  | 'logic'
  | 'variables'
  | 'control_flow'
  | 'test_accuracy'
  | 'output_format';

export interface RubricItem {
  id: string;
  label: string;
  category: RubricCategory;
  maxPoints: number;
  description: string;
}

export interface TestCase {
  id: string;
  name: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  category: 'normal' | 'boundary' | 'negative_zero' | 'equal_values' | 'edge';
  requiredNumbers?: number[];
  requiredKeywords?: string[];
}

export type FlowchartNodeKind = 'start' | 'end' | 'io' | 'process' | 'decision';

export interface FlowchartNode {
  id: string;
  kind: FlowchartNodeKind;
  label: string;
  x: number;
  y: number;
}

export interface FlowchartEdge {
  id: string;
  from: string;
  to: string;
  label?: 'E' | 'H' | '';
}

export interface FlowchartData {
  nodes: FlowchartNode[];
  edges: FlowchartEdge[];
}

export interface MultipleChoiceOption {
  id: 'a' | 'b' | 'c' | 'd' | 'e';
  text: string;
}

export interface FlowchartTaskSpec {
  initialNodes: FlowchartNode[];
  initialEdges: FlowchartEdge[];
  requiredConcepts: string[];
  expectedLoop: boolean;
  expectedDecisionCount: number;
  referenceFlowchart: FlowchartData;
}

export interface Question {
  id: string;
  examId: string;
  groupNumber: 1 | 2 | 3 | 4 | 5;
  subLabel: string;
  type: QuestionType;
  topic: string;
  difficulty: 'Kolay' | 'Orta' | 'Orta-Üst' | 'Zor';
  points: number;
  title: string;
  prompt: string;
  givenCode?: string;
  starterCode?: string;
  options?: MultipleChoiceOption[];
  correctOptionId?: 'a' | 'b' | 'c' | 'd' | 'e';
  misconceptionMap?: Record<string, string>;
  expectedOutput?: string;
  outputTolerance?: {
    ignoreTrailingWhitespace: boolean;
    collapseInternalSpaces: boolean;
    caseInsensitive?: boolean;
  };
  referenceSolution: string;
  detailedExplanation: string;
  pdfCompetencyMatch: string;
  evaluationMethod: string;
  hints: string[];
  rubric: RubricItem[];
  testCases?: TestCase[];
  flowchartTask?: FlowchartTaskSpec;
}

export interface ExamDefinition {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  difficulty: ExamDifficulty;
  defaultDurationMinutes: number;
  totalPoints: number;
  description: string;
  pdfAlignmentNotes: string;
  questions: Question[];
}

export interface QuestionAnswerPayload {
  selectedOptionId?: 'a' | 'b' | 'c' | 'd' | 'e';
  outputText?: string;
  algorithmText?: string;
  flowchart?: FlowchartData;
  code?: string;
  flagged?: boolean;
}

export interface CompileErrorDiagnostic {
  line: number | null;
  column: number | null;
  severity: 'error' | 'warning';
  rawMessage: string;
  turkishExplanation: string;
}

export interface TestCaseResult {
  testCaseId: string;
  name: string;
  category: TestCase['category'];
  passed: boolean;
  timedOut: boolean;
  inputPreview: string;
  expectedOutputPreview: string;
  actualOutput: string;
  exitCode: number | null;
  reason?: string;
}

export interface RubricBreakdownItem {
  rubricId: string;
  label: string;
  earned: number;
  maximum: number;
  rationale: string;
}

export interface AIReviewResult {
  model: string;
  provider: 'evren' | 'local-deterministic-fallback';
  connectionVerified: boolean;
  strengths: string[];
  issues: string[];
  suggestions: string[];
  needsReview: boolean;
  warningMessage?: string;
}

export interface FlowchartStructuralCheck {
  hasStart: boolean;
  hasEnd: boolean;
  disconnectedNodeIds: string[];
  decisionsMissingBranches: string[];
  hasReachablePathToEnd: boolean;
  hasLoopBackEdge: boolean;
  passedChecks: number;
  totalChecks: number;
  notes: string[];
}

export interface StructuredEvaluationResult {
  questionId: string;
  questionType: QuestionType;
  earnedPoints: number;
  maxPoints: number;
  isCorrect: boolean;
  compile?: {
    available: boolean;
    success: boolean;
    errors: CompileErrorDiagnostic[];
    compilerError?: string;
  };
  tests?: {
    passed: number;
    total: number;
    passRate: number;
    details: TestCaseResult[];
  };
  rubric: {
    earned: number;
    maximum: number;
    breakdown: RubricBreakdownItem[];
  };
  aiReview: AIReviewResult;
  flowchartCheck?: FlowchartStructuralCheck;
  errorAnalysis: string;
  solutionLogic: string;
}

export interface AttemptSummary {
  id: string;
  examId: string;
  mode: ExamMode;
  status: 'in_progress' | 'completed';
  durationSeconds: number;
  remainingSeconds: number;
  startedAt: string;
  updatedAt: string;
  submittedAt: string | null;
  totalScore: number | null;
  maxScore: number;
  answeredCount: number;
  totalQuestions: number;
}

export interface TopicPerformance {
  topic: string;
  earnedPoints: number;
  maxPoints: number;
  percentage: number;
}

export interface AttemptDetail {
  attempt: AttemptSummary;
  answers: Record<string, QuestionAnswerPayload>;
  evaluations: Record<string, StructuredEvaluationResult>;
  topicPerformance: TopicPerformance[];
}

export interface SystemHealthStatus {
  compilerAvailable: boolean;
  compilerVersion: string | null;
  evrenConfigured: boolean;
  evrenPrimaryModel: string;
  evrenFallbackModel: string;
  evrenConnectionVerified: boolean;
  evrenStatusMessage: string;
}

export interface AssistantChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AskAssistantResponse {
  reply: string;
  provider: 'evren' | 'local-deterministic-fallback';
  model: string;
  connectionVerified: boolean;
  suggestedFollowUps: string[];
}
