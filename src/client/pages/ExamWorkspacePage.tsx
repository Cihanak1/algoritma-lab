import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Flag,
  HelpCircle,
  Play,
  RotateCcw,
  Send,
  WifiOff,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { CCodeEditor } from '../components/CCodeEditor.js';
import { FlowchartEditor } from '../components/FlowchartEditor.js';
import { EvaluationPanel } from '../components/EvaluationPanel.js';
import { QuestionAssistantPanel } from '../components/QuestionAssistantPanel.js';
import type {
  AttemptSummary,
  ExamDefinition,
  FlowchartData,
  Question,
  QuestionAnswerPayload,
  StructuredEvaluationResult,
} from '../../shared/types.js';

function formatCountdown(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function isQuestionAnswered(ans?: QuestionAnswerPayload): boolean {
  if (!ans) return false;
  if (ans.selectedOptionId) return true;
  if (ans.outputText && ans.outputText.trim().length > 0) return true;
  if (ans.algorithmText && ans.algorithmText.trim().length > 0) return true;
  if (ans.flowchart && ans.flowchart.nodes.length >= 4) return true;
  if (ans.code && ans.code.trim().length > 0) return true;
  return false;
}

function renderFormattedText(text: string) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-code text-[0.92em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function ExamWorkspacePage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState<AttemptSummary | null>(null);
  const [exam, setExam] = useState<ExamDefinition | null>(null);
  const [answers, setAnswers] = useState<Record<string, QuestionAnswerPayload>>({});
  const [evaluations, setEvaluations] = useState<Record<string, StructuredEvaluationResult>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(3600);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'offline'>('idle');
  const [runningCode, setRunningCode] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customStdout, setCustomStdout] = useState<string | null>(null);
  const [checkingStudy, setCheckingStudy] = useState(false);
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const autoSubmittedRef = useRef(false);

  const backupKey = attemptId ? `algolab_backup_${attemptId}` : '';

  // Load attempt & merge any unsynced local backup
  useEffect(() => {
    if (!attemptId) return;
    let active = true;
    setLoading(true);
    api
      .getAttemptDetail(attemptId)
      .then((res) => {
        if (!active) return;
        if (res.attempt.status === 'completed') {
          navigate(`/sonuc/${attemptId}`, { replace: true });
          return;
        }
        let mergedAnswers = { ...res.answers };
        try {
          const rawBackup = localStorage.getItem(`algolab_backup_${attemptId}`);
          if (rawBackup) {
            const parsed = JSON.parse(rawBackup) as Record<string, QuestionAnswerPayload>;
            mergedAnswers = { ...mergedAnswers, ...parsed };
          }
        } catch {
          // ignore localStorage errors
        }
        // Populate initial starterCode / starter flowchart in UI state only if answer doesn't exist yet
        setAttempt(res.attempt);
        setExam(res.exam);
        setAnswers(mergedAnswers);
        setEvaluations(res.evaluations);
        setRemainingSeconds(res.attempt.remainingSeconds);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Sınav oturumu yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attemptId, navigate]);

  const handleFinalSubmit = useCallback(async () => {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    try {
      await api.submitAttempt(attemptId, answers);
      try {
        if (backupKey) localStorage.removeItem(backupKey);
      } catch {
        // ignore
      }
      navigate(`/sonuc/${attemptId}`, { replace: true });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Sınav teslim edilemedi. Bağlantınızı kontrol edip tekrar deneyin.');
      setSubmitting(false);
    }
  }, [attemptId, answers, backupKey, navigate, submitting]);

  // Accurate wall-clock timer anchored on startedAt + durationSeconds (survives tab switch & refresh)
  useEffect(() => {
    if (!attempt || attempt.mode !== 'exam' || attempt.status !== 'in_progress') return;

    const tick = () => {
      const elapsed = Math.floor((Date.now() - Date.parse(attempt.startedAt)) / 1000);
      const left = Math.max(0, attempt.durationSeconds - elapsed);
      setRemainingSeconds(left);
      if (left <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void handleFinalSubmit();
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [attempt, handleFinalSubmit]);

  // Retry syncing local backup when browser comes back online
  useEffect(() => {
    const onOnline = () => {
      if (!attemptId) return;
      setSaveState('saving');
      Promise.all(
        Object.entries(answers).map(([qId, ans]) =>
          api.saveAnswer(attemptId, qId, ans, remainingSeconds),
        ),
      )
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('offline'));
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [attemptId, answers, remainingSeconds]);

  const persistAnswer = useCallback(
    (questionId: string, nextAnswer: QuestionAnswerPayload, immediate = false) => {
      if (!attemptId) return;
      setAnswers((prev) => {
        const updated = { ...prev, [questionId]: nextAnswer };
        try {
          if (backupKey) {
            localStorage.setItem(backupKey, JSON.stringify(updated));
          }
        } catch {
          // ignore
        }
        return updated;
      });

      if (saveTimers.current[questionId]) {
        clearTimeout(saveTimers.current[questionId]);
      }

      const doSave = () => {
        setSaveState('saving');
        api
          .saveAnswer(attemptId, questionId, nextAnswer, remainingSeconds)
          .then(() => setSaveState('saved'))
          .catch(() => setSaveState('offline'));
      };

      if (immediate) {
        doSave();
      } else {
        saveTimers.current[questionId] = setTimeout(doSave, 350);
      }
    },
    [attemptId, backupKey, remainingSeconds],
  );

  const questions = useMemo(() => exam?.questions ?? [], [exam]);
  const currentQuestion: Question | undefined = questions[currentIdx];

  const currentAnswer = useMemo(() => {
    if (!currentQuestion) return {};
    return answers[currentQuestion.id] ?? {};
  }, [answers, currentQuestion]);

  const currentCodeValue =
    currentAnswer.code !== undefined ? currentAnswer.code : currentQuestion?.starterCode ?? '';

  const currentFlowchartValue: FlowchartData = useMemo(() => {
    if (currentAnswer.flowchart) return currentAnswer.flowchart;
    return {
      nodes: currentQuestion?.flowchartTask?.initialNodes ?? [],
      edges: currentQuestion?.flowchartTask?.initialEdges ?? [],
    };
  }, [currentAnswer.flowchart, currentQuestion]);

  const unansweredQuestions = useMemo(
    () => questions.filter((q) => !isQuestionAnswered(answers[q.id])),
    [questions, answers],
  );

  const handleRunCode = async () => {
    if (!currentQuestion || !attemptId) return;
    setRunningCode(true);
    setCustomStdout(null);
    persistAnswer(currentQuestion.id, { ...currentAnswer, code: currentCodeValue }, true);
    try {
      const res = await api.runCode({
        questionId: currentQuestion.id,
        code: currentCodeValue,
        attemptId,
        customInput: customInput.length > 0 ? customInput : undefined,
        includeAiReview: true,
      });
      setEvaluations((prev) => ({ ...prev, [currentQuestion.id]: res.evaluation }));
      if (res.customRunOutput) {
        setCustomStdout(
          res.customRunOutput.timedOut
            ? '[Süre Aşımı: Program 2.5 sn içinde bitmedi]'
            : res.customRunOutput.stdout || '(Çıktı üretilmedi)',
        );
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Kod çalıştırılamadı.');
    } finally {
      setRunningCode(false);
    }
  };

  const handleStudyEvaluate = async () => {
    if (!currentQuestion || !attemptId) return;
    setCheckingStudy(true);
    const payload: QuestionAnswerPayload =
      currentQuestion.type === 'c_coding'
        ? { ...currentAnswer, code: currentCodeValue }
        : currentQuestion.type === 'algorithm_flowchart'
          ? { ...currentAnswer, flowchart: currentFlowchartValue }
          : currentAnswer;
    persistAnswer(currentQuestion.id, payload, true);
    try {
      const { evaluation } = await api.evaluateStudyQuestion({
        questionId: currentQuestion.id,
        answer: payload,
        attemptId,
      });
      setEvaluations((prev) => ({ ...prev, [currentQuestion.id]: evaluation }));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Değerlendirme yapılamadı.');
    } finally {
      setCheckingStudy(false);
    }
  };

  const handleResetStudyQuestion = () => {
    if (!currentQuestion) return;
    setEvaluations((prev) => {
      const copy = { ...prev };
      delete copy[currentQuestion.id];
      return copy;
    });
    persistAnswer(currentQuestion.id, {}, true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-paper)] flex items-center justify-center text-sm text-[var(--ink-secondary)]">
        Sınav oturumu yükleniyor...
      </div>
    );
  }

  if (loadError && !exam) {
    return (
      <div className="min-h-screen bg-[var(--bg-paper)] p-6 flex flex-col items-center justify-center gap-4">
        <p className="text-sm text-[var(--status-fail)]">{loadError}</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white"
        >
          Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  if (!exam || !attempt || !currentQuestion) return null;

  const isWideWorkspace =
    currentQuestion.type === 'c_coding' || currentQuestion.type === 'algorithm_flowchart';
  const currentEval = evaluations[currentQuestion.id];
  const isExamMode = attempt.mode === 'exam';

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)] flex flex-col">
      {/* Sticky Top Examination Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-white">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="p-1.5 rounded border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] shrink-0"
              title="Ana sayfaya dön"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] font-code text-[var(--ink-muted)] truncate">
                {exam.code} • {isExamMode ? 'GERÇEK SINAV MODU' : 'ÇALIŞMA MODU'}
              </div>
              <div className="text-xs sm:text-sm font-semibold truncate">{exam.title}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Save indicator */}
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
              {saveState === 'offline' ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[var(--status-warn)]" />
                  <span className="text-[var(--status-warn)]">Yerel yedekte</span>
                </>
              ) : saveState === 'saving' ? (
                <span>Kaydediliyor...</span>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--status-pass)]" />
                  <span>Otomatik kayıt</span>
                </>
              )}
            </span>

            {/* Countdown Timer (Exam Mode) */}
            {isExamMode && (
              <div
                data-testid="exam-timer"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-code text-xs sm:text-sm font-semibold ${
                  remainingSeconds <= 300
                    ? 'border-[var(--status-fail)] bg-[var(--status-fail-bg)] text-[var(--status-fail)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{formatCountdown(remainingSeconds)}</span>
              </div>
            )}

            {/* Mobile navigator toggle */}
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              className="lg:hidden px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-surface)]"
            >
              Soru {currentIdx + 1}/{questions.length}
            </button>

            <button
              type="button"
              data-testid="open-submit-modal"
              onClick={() => setSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-burgundy)] text-white hover:opacity-95 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isExamMode ? 'Sınavı Bitir' : 'Çalışmayı Bitir'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Question Navigator Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5">
            <div className="flex flex-wrap gap-1.5">
              {questions.map((q, idx) => {
                const answered = isQuestionAnswered(answers[q.id]);
                const flagged = Boolean(answers[q.id]?.flagged);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setMobileNavOpen(false);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-code border ${
                      idx === currentIdx
                        ? 'border-[var(--accent-petrol)] bg-[var(--accent-petrol)] text-white font-semibold'
                        : flagged
                          ? 'border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
                          : answered
                            ? 'border-[var(--status-pass)] bg-[var(--status-pass-bg)] text-[var(--status-pass)]'
                            : 'border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)]'
                    }`}
                  >
                    {q.subLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {loadError && (
        <div className="max-w-[1440px] w-full mx-auto px-4 pt-3">
          <div className="p-2.5 rounded border border-[var(--status-fail)] bg-[var(--status-fail-bg)] text-[var(--status-fail)] text-xs flex items-center justify-between">
            <span>{loadError}</span>
            <button type="button" onClick={() => setLoadError(null)} className="underline ml-2">
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-5 flex flex-col lg:flex-row gap-5">
        {/* Left/Main Workspace */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Compact Top Question Strip on Wide Coding/Flowchart Views */}
          {isWideWorkspace && (
            <div className="hidden lg:flex items-center justify-between gap-2 px-3 py-2 rounded border border-[var(--border-hairline)] bg-white text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                {questions.map((q, idx) => {
                  const answered = isQuestionAnswered(answers[q.id]);
                  const flagged = Boolean(answers[q.id]?.flagged);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`px-2 py-1 rounded font-code border cursor-pointer ${
                        idx === currentIdx
                          ? 'border-[var(--accent-petrol)] bg-[var(--accent-petrol)] text-white font-semibold'
                          : flagged
                            ? 'border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
                            : answered
                              ? 'border-[var(--status-pass)] bg-[var(--status-pass-bg)] text-[var(--status-pass)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {q.subLabel}
                    </button>
                  );
                })}
              </div>
              <span className="text-[var(--ink-muted)] font-code shrink-0">
                {questions.length - unansweredQuestions.length}/{questions.length} Cevaplandı
              </span>
            </div>
          )}

          {/* Question Workspace Grid: 1 col for MCQ/Output, 2 cols on lg for C/Flowchart */}
          <div className={isWideWorkspace ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start' : 'space-y-4'}>
            {/* Question Statement Column */}
            <section
              className={`${
                isWideWorkspace ? 'xl:col-span-5' : ''
              } border border-[var(--border-hairline)] bg-white rounded-md p-4 sm:p-5 space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-code font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                    Bölüm {currentQuestion.groupNumber} • {currentQuestion.subLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)]">
                    {currentQuestion.topic}
                  </span>
                  <span className="font-code font-semibold text-[var(--accent-petrol)]">
                    {currentQuestion.points} Puan
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    persistAnswer(
                      currentQuestion.id,
                      { ...currentAnswer, flagged: !currentAnswer.flagged },
                      true,
                    )
                  }
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs border cursor-pointer ${
                    currentAnswer.flagged
                      ? 'border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)] font-medium'
                      : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <Flag className="w-3 h-3" />
                  <span>{currentAnswer.flagged ? 'İşaretli' : 'İşaretle'}</span>
                </button>
              </div>

              <div className="space-y-3">
                <h2 className="font-editorial text-lg sm:text-xl font-bold text-[var(--ink-primary)] m-0">
                  {currentQuestion.title}
                </h2>
                <div className="prose prose-sm max-w-none text-[var(--ink-primary)] whitespace-pre-line leading-relaxed">
                  {renderFormattedText(currentQuestion.prompt)}
                </div>
              </div>

              {currentQuestion.givenCode && (
                <div className="rounded border border-[var(--border-strong)] bg-[#1A1D21] text-[#E6E6E6] p-3.5 overflow-x-auto">
                  <pre className="m-0 text-xs sm:text-[13px] leading-relaxed font-code">
                    <code>{currentQuestion.givenCode}</code>
                  </pre>
                </div>
              )}

              {/* Multiple Choice Input */}
              {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
                <div className="space-y-2 pt-2">
                  {currentQuestion.options.map((opt) => {
                    const selected = currentAnswer.selectedOptionId === opt.id;
                    return (
                      <label
                        key={opt.id}
                        data-testid={`mcq-${currentQuestion.id}-${opt.id}`}
                        className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-colors ${
                          selected
                            ? 'border-[var(--accent-petrol)] bg-[#EBF5EF]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-paper)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`mcq-${currentQuestion.id}`}
                          value={opt.id}
                          checked={selected}
                          onChange={() =>
                            persistAnswer(
                              currentQuestion.id,
                              { ...currentAnswer, selectedOptionId: opt.id },
                              true,
                            )
                          }
                          className="mt-1 accent-[var(--accent-petrol)]"
                        />
                        <span className="text-sm font-medium text-[var(--ink-primary)]">
                          <strong className="font-code mr-1.5">{opt.id})</strong>
                          {opt.text}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Code Output Input */}
              {currentQuestion.type === 'code_output' && (
                <div className="space-y-2 pt-2">
                  <label
                    htmlFor={`output-${currentQuestion.id}`}
                    className="block text-xs font-semibold text-[var(--ink-secondary)]"
                  >
                    Ekran Çıktısı (Satır geçişlerine ve boşluklara dikkat ederek yazınız):
                  </label>
                  <textarea
                    id={`output-${currentQuestion.id}`}
                    data-testid={`code-output-input-${currentQuestion.id}`}
                    rows={6}
                    value={currentAnswer.outputText ?? ''}
                    onChange={(e) =>
                      persistAnswer(currentQuestion.id, {
                        ...currentAnswer,
                        outputText: e.target.value,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Tab') {
                        e.preventDefault();
                        const target = e.currentTarget;
                        const start = target.selectionStart;
                        const end = target.selectionEnd;
                        const nextVal =
                          (currentAnswer.outputText ?? '').slice(0, start) +
                          '\t' +
                          (currentAnswer.outputText ?? '').slice(end);
                        persistAnswer(currentQuestion.id, {
                          ...currentAnswer,
                          outputText: nextVal,
                        });
                        setTimeout(() => {
                          target.selectionStart = target.selectionEnd = start + 1;
                        }, 0);
                      }
                    }}
                    placeholder="Örneğin:&#10;a=6 b=6 c=9"
                    className="w-full p-3 rounded border border-[var(--border-strong)] bg-[#1A1D21] text-[#F1F1F1] font-code text-xs sm:text-sm leading-relaxed"
                  />
                </div>
              )}

              {/* Rubric summary for coding/algorithm questions */}
              {(currentQuestion.type === 'c_coding' || currentQuestion.type === 'algorithm_flowchart') && (
                <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                    Puanlama Rubriği ({currentQuestion.points} Puan)
                  </div>
                  <ul className="m-0 pl-4 text-xs text-[var(--ink-secondary)] space-y-1">
                    {currentQuestion.rubric.map((r) => (
                      <li key={r.id}>
                        <strong>{r.label} ({r.maxPoints}p):</strong> {r.description}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Study Mode Tools: Hints & Check Answer */}
              {!isExamMode && (
                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2">
                  {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setShowHints((p) => ({ ...p, [currentQuestion.id]: !p[currentQuestion.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[var(--accent-petrol)]" />
                      <span>{showHints[currentQuestion.id] ? 'İpucunu Gizle' : 'İpucu Göster'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={checkingStudy}
                    onClick={handleStudyEvaluate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white hover:bg-[var(--accent-petrol-hover)] disabled:opacity-60 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{checkingStudy ? 'Değerlendiriliyor...' : 'Cevabı Kontrol Et'}</span>
                  </button>

                  {currentEval && (
                    <button
                      type="button"
                      onClick={handleResetStudyQuestion}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Soruyu Tekrar Çöz</span>
                    </button>
                  )}
                </div>
              )}

              {!isExamMode && showHints[currentQuestion.id] && currentQuestion.hints && (
                <div className="p-3 rounded border border-[var(--accent-petrol)] bg-[#F3F8F5] text-xs space-y-1">
                  <div className="font-semibold text-[var(--accent-petrol)]">Çalışma İpuçları:</div>
                  <ul className="m-0 pl-4 space-y-1 text-[var(--ink-primary)]">
                    {currentQuestion.hints.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Study Mode Instant Feedback */}
              {!isExamMode && currentEval && (
                <EvaluationPanel evaluation={currentEval} showSolutionLogic={true} />
              )}
            </section>

            {/* Right Workspace for C Coding & Algorithm/Flowchart */}
            {currentQuestion.type === 'c_coding' && (
              <section className="xl:col-span-7 space-y-3 min-w-0">
                <CCodeEditor
                  value={currentCodeValue}
                  onChange={(nextCode) =>
                    persistAnswer(currentQuestion.id, { ...currentAnswer, code: nextCode })
                  }
                  mode={attempt.mode}
                  diagnostics={currentEval?.compile?.errors ?? []}
                  onResetStarter={() =>
                    persistAnswer(
                      currentQuestion.id,
                      { ...currentAnswer, code: currentQuestion.starterCode ?? '' },
                      true,
                    )
                  }
                />

                {/* Compile & Test Action Bar */}
                <div className="border border-[var(--border-hairline)] bg-white rounded-md p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      data-testid={`run-code-${currentQuestion.id}`}
                      disabled={runningCode}
                      onClick={handleRunCode}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white hover:bg-[var(--accent-petrol-hover)] disabled:opacity-60 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{runningCode ? 'Derleniyor ve Test Ediliyor...' : 'Kodu Derle ve Test Et'}</span>
                    </button>

                    <span className="text-xs text-[var(--ink-muted)]">
                      İzole GCC 14.2.0 Sandbox • 2.5 sn süre sınırı
                    </span>
                  </div>

                  {/* Custom stdin box */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label
                        htmlFor={`custom-stdin-${currentQuestion.id}`}
                        className="block font-medium text-[var(--ink-secondary)] mb-1"
                      >
                        İsteğe Bağlı Özel Girdi (stdin):
                      </label>
                      <textarea
                        id={`custom-stdin-${currentQuestion.id}`}
                        rows={2}
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="Kendi test girdinizi yazabilirsiniz..."
                        className="w-full p-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] font-code text-xs"
                      />
                    </div>
                    {customStdout !== null && (
                      <div>
                        <span className="block font-medium text-[var(--ink-secondary)] mb-1">
                          Özel Girdi Çıktısı:
                        </span>
                        <pre className="m-0 p-2 rounded border border-[var(--border-hairline)] bg-[#1A1D21] text-[#E6E6E6] font-code text-xs min-h-[54px] overflow-x-auto">
                          {customStdout}
                        </pre>
                      </div>
                    )}
                  </div>

                  {/* Live Compilation & Test Result (does NOT reveal reference solution during exam mode!) */}
                  {currentEval && (
                    <EvaluationPanel
                      evaluation={currentEval}
                      showSolutionLogic={!isExamMode}
                      compact={isExamMode}
                    />
                  )}
                </div>
              </section>
            )}

            {currentQuestion.type === 'algorithm_flowchart' && (
              <section className="xl:col-span-7 space-y-4 min-w-0">
                <div className="border border-[var(--border-hairline)] bg-white rounded-md p-4 space-y-2">
                  <label
                    htmlFor={`alg-${currentQuestion.id}`}
                    className="block text-xs font-semibold text-[var(--ink-secondary)]"
                  >
                    1. Bölüm — Adım Adım Algoritma Metni:
                  </label>
                  <textarea
                    id={`alg-${currentQuestion.id}`}
                    data-testid={`algorithm-input-${currentQuestion.id}`}
                    rows={7}
                    value={currentAnswer.algorithmText ?? ''}
                    onChange={(e) =>
                      persistAnswer(currentQuestion.id, {
                        ...currentAnswer,
                        algorithmText: e.target.value,
                      })
                    }
                    placeholder={'Adım 1: Başla\nAdım 2: Sayıyı oku\nAdım 3: ...'}
                    className="w-full p-3 rounded border border-[var(--border-strong)] bg-[var(--bg-paper)] font-code text-xs sm:text-sm leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                    2. Bölüm — Etkileşimli Akış Diyagramı Çalışma Alanı:
                  </div>
                  <FlowchartEditor
                    value={currentFlowchartValue}
                    onChange={(nextFlowchart) =>
                      persistAnswer(currentQuestion.id, {
                        ...currentAnswer,
                        flowchart: nextFlowchart,
                      })
                    }
                    initialTemplate={{
                      nodes: currentQuestion.flowchartTask?.initialNodes ?? [],
                      edges: currentQuestion.flowchartTask?.initialEdges ?? [],
                    }}
                    expectedLoop={currentQuestion.flowchartTask?.expectedLoop ?? true}
                  />
                </div>
              </section>
            )}
          </div>

          {/* Bottom Prev / Next Bar */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded border border-[var(--border-strong)] bg-white text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Önceki Soru</span>
            </button>

            <span className="text-xs font-code text-[var(--ink-secondary)]">
              Soru {currentIdx + 1} / {questions.length}
            </span>

            <button
              type="button"
              disabled={currentIdx >= questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white disabled:opacity-40 cursor-pointer"
            >
              <span>Sonraki Soru</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Sidebar: Question Navigator (narrow views on lg+) + Question Assistant (all views) */}
        <aside className="w-full lg:w-72 xl:w-80 shrink-0 space-y-4 self-start lg:sticky lg:top-20">
          {!isWideWorkspace && (
            <div className="hidden lg:block border border-[var(--border-hairline)] bg-white rounded-md p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-secondary)] m-0">
                  Soru Navigasyonu
                </h3>
                <span className="text-xs font-code text-[var(--ink-muted)]">
                  {questions.length - unansweredQuestions.length}/{questions.length}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {questions.map((q, idx) => {
                  const answered = isQuestionAnswered(answers[q.id]);
                  const flagged = Boolean(answers[q.id]?.flagged);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      data-testid={`nav-q-${q.subLabel}`}
                      onClick={() => setCurrentIdx(idx)}
                      className={`py-2 px-1.5 rounded text-xs font-code border text-center cursor-pointer ${
                        idx === currentIdx
                          ? 'border-[var(--accent-petrol)] bg-[var(--accent-petrol)] text-white font-semibold'
                          : flagged
                            ? 'border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
                            : answered
                              ? 'border-[var(--status-pass)] bg-[var(--status-pass-bg)] text-[var(--status-pass)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {q.subLabel}
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] text-[var(--ink-secondary)] space-y-1 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-[var(--accent-petrol)] inline-block" />
                  <span>Aktif Soru</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-[var(--status-pass-bg)] border border-[var(--status-pass)] inline-block" />
                  <span>Cevaplandı</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-[var(--status-warn-bg)] border border-[var(--status-warn)] inline-block" />
                  <span>Gözden Geçirilecek</span>
                </div>
              </div>
            </div>
          )}

          <QuestionAssistantPanel
            question={currentQuestion}
            mode={attempt.mode}
            currentAnswer={
              currentQuestion.type === 'c_coding'
                ? { ...currentAnswer, code: currentCodeValue }
                : currentQuestion.type === 'algorithm_flowchart'
                  ? { ...currentAnswer, flowchart: currentFlowchartValue }
                  : currentAnswer
            }
          />
        </aside>
      </div>

      {/* Radix Submit Confirmation Dialog */}
      <Dialog.Root open={submitModalOpen} onOpenChange={setSubmitModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/45 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[92vw] max-w-md rounded-md border border-[var(--border-strong)] bg-white p-5 space-y-4">
            <Dialog.Title className="font-editorial text-lg font-bold text-[var(--ink-primary)] m-0">
              {isExamMode ? 'Sınavı Teslim Etmek İstiyor musunuz?' : 'Çalışmayı Tamamla'}
            </Dialog.Title>
            <Dialog.Description className="text-xs sm:text-sm text-[var(--ink-secondary)] m-0">
              {unansweredQuestions.length === 0
                ? 'Tüm sorular cevaplandı. Teslim ettiğinizde kodlarınız GCC derleyicisinde test edilecek ve sonuç raporunuz oluşturulacaktır.'
                : `Henüz cevaplanmamış ${unansweredQuestions.length} soru bulunmaktadır:`}
            </Dialog.Description>

            {unansweredQuestions.length > 0 && (
              <div className="p-3 rounded border border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-xs space-y-1.5 max-h-44 overflow-y-auto">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--status-warn)]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Cevaplanmayan Sorular</span>
                </div>
                <ul className="m-0 pl-5 text-[var(--ink-primary)] space-y-0.5">
                  {unansweredQuestions.map((uq) => (
                    <li key={uq.id}>
                      <strong>{uq.subLabel}</strong> — {uq.title} ({uq.points}p)
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={submitting}
                  className="px-3.5 py-2 text-xs font-medium rounded border border-[var(--border-strong)] bg-white text-[var(--ink-primary)] cursor-pointer"
                >
                  Sınava Dön
                </button>
              </Dialog.Close>
              <button
                type="button"
                data-testid="confirm-submit-exam"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-burgundy)] text-white disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Değerlendiriliyor...' : 'Evet, Teslim Et ve Hesapla'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
