import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  History,
  Play,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { api, type ExamSummaryDto, type WeakTopicDto } from '../lib/api.js';
import type { AttemptSummary, ExamMode, SystemHealthStatus } from '../../shared/types.js';

export function HomePage() {
  const navigate = useNavigate();
  const [exams, setExams] = useState<ExamSummaryDto[]>([]);
  const [attempts, setAttempts] = useState<AttemptSummary[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopicDto[]>([]);
  const [health, setHealth] = useState<SystemHealthStatus | null>(null);
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [historyFilter, setHistoryFilter] = useState<'all' | ExamMode>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startingExamId, setStartingExamId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getExams(), api.getAttempts(), api.getHealth()])
      .then(([exRes, attRes, hRes]) => {
        if (!active) return;
        setExams(exRes.exams);
        setAttempts(attRes.attempts);
        setWeakTopics(attRes.weakTopics);
        setHealth(hRes);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Veriler yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const startSession = async (examId: string, mode: ExamMode) => {
    setStartingExamId(`${examId}-${mode}`);
    setError(null);
    try {
      const { attempt } = await api.createAttempt(
        examId,
        mode,
        mode === 'exam' ? durationMinutes : undefined,
      );
      navigate(`/sinav/${attempt.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Oturum başlatılamadı.');
      setStartingExamId(null);
    }
  };

  const getExamAttempts = (examId: string) => attempts.filter((a) => a.examId === examId);

  const filteredHistory = attempts.filter((a) =>
    historyFilter === 'all' ? true : a.mode === historyFilter,
  );

  return (
    <div className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink-primary)]">
      {/* Editorial Academic Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-petrol)]">
              ABM 101 • Algoritma ve Programlama (C Dili)
            </div>
            <h1 className="font-editorial text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink-primary)] mt-0.5">
              Algoritma Lab — Vize Simülatörü
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border ${
                health?.compilerAvailable
                  ? 'border-[var(--status-pass)] bg-[var(--status-pass-bg)] text-[var(--status-pass)]'
                  : 'border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)]'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>
                {health
                  ? health.compilerAvailable
                    ? `C Derleyici: ${health.compilerVersion || 'GCC Hazır'}`
                    : 'C Derleyici: Bulunamadı'
                  : 'Derleyici kontrol ediliyor...'}
              </span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              title={health?.evrenStatusMessage}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  health?.evrenConnectionVerified ? 'bg-[var(--status-pass)]' : 'bg-[var(--status-warn)]'
                }`}
              />
              <span>
                {health?.evrenConnectionVerified
                  ? `EVREN: ${health.evrenPrimaryModel}`
                  : 'Değerlendirme: Hibrit + Deterministik'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {error && (
          <div className="p-3 rounded border border-[var(--status-fail)] bg-[var(--status-fail-bg)] text-[var(--status-fail)] text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Academic Scope Notice */}
        <section className="border border-[var(--border-hairline)] bg-white rounded-md p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              Müfredat Kapsamı ve Ölçme Düzeni
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed m-0">
              Beş özgün deneme sınavı; algoritma ve akış diyagramı, temel C operatörleri, döngüler,
              koşullu ifadeler ve <strong>tek boyutlu diziler</strong> (2B dizi, pointer ve struct hariç)
              sınırı esas alınarak hazırlanmıştır. Her sınav toplam <strong>100 puan</strong> üzerinden
              gerçek C derleyicisiyle değerlendirilir.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 md:border-l border-[var(--border-hairline)] pt-3 md:pt-0 md:pl-4">
            <label htmlFor="duration-select" className="text-xs font-medium text-[var(--ink-secondary)]">
              Sınav Süresi:
            </label>
            <select
              id="duration-select"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-strong)] bg-[var(--bg-paper)] text-[var(--ink-primary)]"
            >
              <option value={30}>30 Dakika</option>
              <option value={45}>45 Dakika</option>
              <option value={60}>60 Dakika (Varsayılan)</option>
              <option value={75}>75 Dakika</option>
              <option value={90}>90 Dakika</option>
            </select>
          </div>
        </section>

        {/* Main Tabs: Exams vs History */}
        <Tabs.Root defaultValue="exams" className="space-y-4">
          <Tabs.List className="flex items-center gap-1 border-b border-[var(--border-hairline)]">
            <Tabs.Trigger
              value="exams"
              className="px-4 py-2.5 text-sm font-medium border-b-2 border-transparent text-[var(--ink-secondary)] data-[state=active]:border-[var(--accent-petrol)] data-[state=active]:text-[var(--accent-petrol)] data-[state=active]:font-semibold cursor-pointer"
            >
              Deneme Sınavları (5)
            </Tabs.Trigger>
            <Tabs.Trigger
              value="history"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 border-transparent text-[var(--ink-secondary)] data-[state=active]:border-[var(--accent-petrol)] data-[state=active]:text-[var(--accent-petrol)] data-[state=active]:font-semibold cursor-pointer"
            >
              <History className="w-4 h-4" />
              <span>Sınav Geçmişi ({attempts.length})</span>
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="exams" className="space-y-3">
            {loading ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)] border border-[var(--border-hairline)] bg-white rounded-md">
                Deneme sınavları yükleniyor...
              </div>
            ) : (
              exams.map((exam) => {
                const examAttempts = getExamAttempts(exam.id);
                const activeExamAttempt = examAttempts.find(
                  (a) => a.mode === 'exam' && a.status === 'in_progress',
                );
                const activeStudyAttempt = examAttempts.find(
                  (a) => a.mode === 'study' && a.status === 'in_progress',
                );
                const latestCompletedExam = examAttempts.find(
                  (a) => a.mode === 'exam' && a.status === 'completed',
                );
                const latestCompletedStudy = examAttempts.find(
                  (a) => a.mode === 'study' && a.status === 'completed',
                );

                return (
                  <article
                    key={exam.id}
                    data-testid={`exam-card-${exam.id}`}
                    className="border border-[var(--border-hairline)] bg-white rounded-md p-4 sm:p-5 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      {/* Left Identity & Description */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-code font-semibold px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-primary)]">
                            {exam.code}
                          </span>
                          <span className="px-2 py-0.5 rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)]">
                            {exam.difficulty}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--ink-secondary)]">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{durationMinutes} dk</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--ink-secondary)]">
                            <FileText className="w-3.5 h-3.5" />
                            <span>
                              {exam.questionCount} Soru • {exam.totalPoints} Puan
                            </span>
                          </span>
                        </div>

                        <div>
                          <h3 className="font-editorial text-lg font-bold text-[var(--ink-primary)]">
                            {exam.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5 m-0">
                            {exam.description}
                          </p>
                        </div>

                        {/* Previous attempt results separated by mode */}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          {latestCompletedExam ? (
                            <span className="inline-flex items-center gap-1 text-[var(--accent-petrol)] font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                Son Sınav Modu: <strong>{latestCompletedExam.totalScore}/100</strong>
                              </span>
                            </span>
                          ) : (
                            <span className="text-[var(--ink-muted)]">Sınav Modu: Henüz çözülmedi</span>
                          )}

                          <span className="text-[var(--border-strong)]">•</span>

                          {latestCompletedStudy ? (
                            <span className="text-[var(--ink-secondary)] font-medium">
                              Son Çalışma Modu: <strong>{latestCompletedStudy.totalScore}/100</strong>
                            </span>
                          ) : (
                            <span className="text-[var(--ink-muted)]">Çalışma Modu: Kayıt yok</span>
                          )}
                        </div>
                      </div>

                      {/* Right Action Buttons */}
                      <div className="flex flex-wrap sm:flex-nowrap lg:flex-col xl:flex-row items-stretch sm:items-center gap-2 shrink-0">
                        {activeExamAttempt ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/sinav/${activeExamAttempt.id}`)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[var(--accent-burgundy)] text-white hover:opacity-95 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Sınava Devam Et ({Math.ceil(activeExamAttempt.remainingSeconds / 60)} dk)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-testid={`start-exam-${exam.id}`}
                            disabled={startingExamId !== null}
                            onClick={() => startSession(exam.id, 'exam')}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white hover:bg-[var(--accent-petrol-hover)] disabled:opacity-60 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{latestCompletedExam ? 'Sınavı Tekrar Çöz' : 'Sınav Modunda Başlat'}</span>
                          </button>
                        )}

                        {activeStudyAttempt ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/sinav/${activeStudyAttempt.id}`)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded border border-[var(--accent-petrol)] text-[var(--accent-petrol)] bg-white hover:bg-[var(--bg-surface)] cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Çalışmaya Devam Et</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-testid={`start-study-${exam.id}`}
                            disabled={startingExamId !== null}
                            onClick={() => startSession(exam.id, 'study')}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded border border-[var(--border-strong)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] disabled:opacity-60 cursor-pointer"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Çalışma Modu</span>
                          </button>
                        )}

                        {latestCompletedExam && (
                          <button
                            type="button"
                            onClick={() => navigate(`/sonuc/${latestCompletedExam.id}`)}
                            className="inline-flex items-center justify-center px-3 py-2 text-xs font-medium rounded border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                          >
                            Sonucu İncele
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </Tabs.Content>

          <Tabs.Content value="history" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs">
                {(['all', 'exam', 'study'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setHistoryFilter(f)}
                    className={`px-3 py-1.5 rounded border font-medium cursor-pointer ${
                      historyFilter === f
                        ? 'border-[var(--accent-petrol)] bg-[var(--accent-petrol)] text-white'
                        : 'border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)]'
                    }`}
                  >
                    {f === 'all' ? 'Tümü' : f === 'exam' ? 'Gerçek Sınav Modu' : 'Çalışma Modu'}
                  </button>
                ))}
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--ink-muted)] border border-[var(--border-hairline)] bg-white rounded-md">
                Henüz kaydedilmiş sınav veya çalışma oturumu bulunmuyor.
              </div>
            ) : (
              <div className="border border-[var(--border-hairline)] bg-white rounded-md overflow-x-auto">
                <table className="w-full text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg-surface)] text-left border-b border-[var(--border-hairline)] text-xs text-[var(--ink-secondary)]">
                      <th className="py-2.5 px-4 font-semibold">Sınav</th>
                      <th className="py-2.5 px-4 font-semibold">Mod</th>
                      <th className="py-2.5 px-4 font-semibold">Durum</th>
                      <th className="py-2.5 px-4 font-semibold">Cevaplanan</th>
                      <th className="py-2.5 px-4 font-semibold">Puan</th>
                      <th className="py-2.5 px-4 font-semibold">Tarih</th>
                      <th className="py-2.5 px-4 font-semibold text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {filteredHistory.map((att) => {
                      const examTitle = exams.find((e) => e.id === att.examId)?.title ?? att.examId;
                      return (
                        <tr key={att.id} className="hover:bg-[var(--bg-paper)]">
                          <td className="py-2.5 px-4 font-medium text-[var(--ink-primary)]">{examTitle}</td>
                          <td className="py-2.5 px-4">
                            <span className="px-2 py-0.5 rounded text-xs border border-[var(--border-hairline)] bg-[var(--bg-paper)]">
                              {att.mode === 'exam' ? 'Sınav' : 'Çalışma'}
                            </span>
                          </td>
                          <td className="py-2.5 px-4">
                            {att.status === 'completed' ? (
                              <span className="text-[var(--status-pass)] font-medium">Tamamlandı</span>
                            ) : (
                              <span className="text-[var(--status-warn)] font-medium">Devam Ediyor</span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 font-code text-xs">
                            {att.answeredCount}/{att.totalQuestions}
                          </td>
                          <td className="py-2.5 px-4 font-code font-semibold">
                            {att.totalScore !== null ? `${att.totalScore} / ${att.maxScore}` : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-[var(--ink-secondary)]">
                            {new Date(att.startedAt).toLocaleString('tr-TR')}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            {att.status === 'completed' ? (
                              <button
                                type="button"
                                onClick={() => navigate(`/sonuc/${att.id}`)}
                                className="text-xs font-semibold text-[var(--accent-petrol)] hover:underline cursor-pointer"
                              >
                                Raporu Aç
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => navigate(`/sinav/${att.id}`)}
                                className="text-xs font-semibold text-[var(--accent-burgundy)] hover:underline cursor-pointer"
                              >
                                Devam Et
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {weakTopics.length > 0 && (
              <section className="border border-[var(--border-hairline)] bg-white rounded-md p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                  Tekrar Edilmesi Önerilen Konular (Yanlış Kayıtları)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {weakTopics.map((w) => (
                    <span
                      key={w.topic}
                      className="px-2.5 py-1 rounded text-xs border border-[var(--status-warn)] bg-[var(--status-warn-bg)] text-[var(--status-warn)]"
                    >
                      {w.topic} — <strong>{w.wrongCount}</strong> hatalı / {w.totalAttempts} deneme
                    </span>
                  ))}
                </div>
              </section>
            )}
          </Tabs.Content>
        </Tabs.Root>
      </main>
    </div>
  );
}
