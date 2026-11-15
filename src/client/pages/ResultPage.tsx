import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Printer, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../lib/api.js';
import { EvaluationPanel } from '../components/EvaluationPanel.js';
import type {
  AttemptSummary,
  ExamDefinition,
  QuestionAnswerPayload,
  StructuredEvaluationResult,
  TopicPerformance,
} from '../../shared/types.js';

export function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState<AttemptSummary | null>(null);
  const [exam, setExam] = useState<ExamDefinition | null>(null);
  const [answers, setAnswers] = useState<Record<string, QuestionAnswerPayload>>({});
  const [evaluations, setEvaluations] = useState<Record<string, StructuredEvaluationResult>>({});
  const [topicPerformance, setTopicPerformance] = useState<TopicPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    let active = true;
    api
      .getAttemptDetail(attemptId)
      .then((res) => {
        if (!active) return;
        setAttempt(res.attempt);
        setExam(res.exam);
        setAnswers(res.answers);
        setEvaluations(res.evaluations);
        setTopicPerformance(res.topicPerformance);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Sonuç raporu yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attemptId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-paper)] flex items-center justify-center text-sm text-[var(--ink-secondary)]">
        Sonuç raporu hazırlanıyor...
      </div>
    );
  }

  if (error || !attempt || !exam) {
    return (
      <div className="min-h-screen bg-[var(--bg-paper)] p-6 flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-[var(--status-fail)]">{error || 'Sonuç bulunamadı.'}</p>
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

  const totalEarned = attempt.totalScore ?? 0;
  const correctCount = Object.values(evaluations).filter((e) => e.isCorrect).length;
  const partialCount = Object.values(evaluations).filter(
    (e) => !e.isCorrect && e.earnedPoints > 0,
  ).length;
  const wrongOrEmptyCount = exam.questions.length - correctCount - partialCount;

  const formatStudentAnswer = (qType: string, qId: string): string => {
    const ans = answers[qId];
    if (!ans) return '(Boş bırakıldı)';
    if (qType === 'multiple_choice') return ans.selectedOptionId ? `Şık: ${ans.selectedOptionId})` : '(Boş bırakıldı)';
    if (qType === 'code_output') return ans.outputText?.trim() ? ans.outputText : '(Boş bırakıldı)';
    if (qType === 'algorithm_flowchart') {
      const alg = ans.algorithmText?.trim() || '(Algoritma metni yazılmadı)';
      const nodeCount = ans.flowchart?.nodes.length ?? 0;
      const edgeCount = ans.flowchart?.edges.length ?? 0;
      return `${alg}\n\n[Akış Diyagramı: ${nodeCount} düğüm, ${edgeCount} bağlantı]`;
    }
    return ans.code?.trim() ? ans.code : '(Kod yazılmadı)';
  };

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-white no-print">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ana Sayfaya Dön</span>
            </button>
            <span className="text-xs font-code text-[var(--ink-muted)]">{exam.code}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-[var(--border-strong)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Yazdır / PDF Kaydet</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const { attempt: newAttempt } = await api.createAttempt(
                  exam.id,
                  attempt.mode,
                  exam.defaultDurationMinutes,
                );
                navigate(`/sinav/${newAttempt.id}`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white hover:bg-[var(--accent-petrol-hover)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Sınavı Tekrar Çöz</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Summary Report Sheet */}
        <section className="border border-[var(--border-hairline)] bg-white rounded-md p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-petrol)]">
                ABM 101 Sınav Değerlendirme ve Hata Analiz Raporu
              </div>
              <h1 className="font-editorial text-2xl font-bold text-[var(--ink-primary)] mt-1">
                {exam.title}
              </h1>
              <div className="text-xs text-[var(--ink-secondary)] mt-1">
                Mod: {attempt.mode === 'exam' ? 'Gerçek Sınav Modu' : 'Çalışma Modu'} • Teslim:{' '}
                {attempt.submittedAt
                  ? new Date(attempt.submittedAt).toLocaleString('tr-TR')
                  : 'Tamamlandı'}
              </div>
            </div>

            <div className="border border-[var(--accent-petrol)] bg-[var(--status-pass-bg)] px-5 py-3 rounded text-center shrink-0">
              <div className="text-[11px] uppercase tracking-wide font-semibold text-[var(--accent-petrol)]">
                Toplam Puan
              </div>
              <div data-testid="total-score" className="font-code text-3xl font-bold text-[var(--ink-primary)]">
                {totalEarned} <span className="text-base font-normal text-[var(--ink-secondary)]">/ {attempt.maxScore}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)]">
              <span className="text-[var(--ink-muted)] block">Cevaplanan Soru</span>
              <span className="font-code text-base font-bold">
                {attempt.answeredCount} / {attempt.totalQuestions}
              </span>
            </div>
            <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--status-pass-bg)]">
              <span className="text-[var(--status-pass)] block">Tam Doğru</span>
              <span className="font-code text-base font-bold text-[var(--status-pass)]">{correctCount}</span>
            </div>
            <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--status-warn-bg)]">
              <span className="text-[var(--status-warn)] block">Kısmi Puan</span>
              <span className="font-code text-base font-bold text-[var(--status-warn)]">{partialCount}</span>
            </div>
            <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--status-fail-bg)]">
              <span className="text-[var(--status-fail)] block">Yanlış / Boş</span>
              <span className="font-code text-base font-bold text-[var(--status-fail)]">{wrongOrEmptyCount}</span>
            </div>
          </div>

          {/* Topic-based performance */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
              Konu Bazlı Performans Analizi
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topicPerformance.map((tp) => (
                <div
                  key={tp.topic}
                  className="p-2.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--ink-primary)] truncate">{tp.topic}</span>
                    <span className="font-code font-semibold shrink-0">
                      {tp.earnedPoints}/{tp.maxPoints} (%{tp.percentage})
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded bg-[var(--border-hairline)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent-petrol)]"
                      style={{ width: `${Math.min(100, Math.max(0, tp.percentage))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Detailed Question-by-Question Review */}
        <section className="space-y-4">
          <h2 className="font-editorial text-xl font-bold text-[var(--ink-primary)]">
            Soru Bazlı Çözüm ve Hata Analizi
          </h2>

          {exam.questions.map((q) => {
            const ev = evaluations[q.id];
            return (
              <article
                key={q.id}
                data-testid={`result-question-${q.id}`}
                className="border border-[var(--border-hairline)] bg-white rounded-md p-4 sm:p-5 space-y-4 print-break-inside-avoid"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-code font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
                      {q.subLabel}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[var(--ink-primary)] m-0">
                      {q.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-code">
                    {ev?.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--status-pass)]" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[var(--status-fail)]" />
                    )}
                    <span className="font-bold">
                      {ev ? `${ev.earnedPoints} / ${ev.maxPoints}` : `0 / ${q.points}`} Puan
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] whitespace-pre-line m-0">
                  {q.prompt}
                </p>

                {q.givenCode && (
                  <pre className="p-3 rounded border border-[var(--border-strong)] bg-[#1A1D21] text-[#E6E6E6] font-code text-xs overflow-x-auto m-0">
                    <code>{q.givenCode}</code>
                  </pre>
                )}

                {/* Student Answer vs Expected Answer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] space-y-1">
                    <span className="font-semibold text-[var(--ink-secondary)] block">
                      Öğrencinin Yanıtı:
                    </span>
                    <pre className="m-0 font-code whitespace-pre-wrap break-words text-[var(--ink-primary)]">
                      {formatStudentAnswer(q.type, q.id)}
                    </pre>
                  </div>
                  <div className="p-3 rounded border border-[var(--border-hairline)] bg-[#F7FBF8] space-y-1">
                    <span className="font-semibold text-[var(--accent-petrol)] block">
                      Beklenen Yanıt / Örnek Referans Çözüm:
                    </span>
                    <pre className="m-0 font-code whitespace-pre-wrap break-words text-[var(--ink-primary)]">
                      {q.referenceSolution}
                    </pre>
                  </div>
                </div>

                {ev && <EvaluationPanel evaluation={ev} showSolutionLogic={true} />}
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
