import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { StructuredEvaluationResult } from '../../shared/types.js';

interface EvaluationPanelProps {
  evaluation: StructuredEvaluationResult;
  showSolutionLogic?: boolean;
  compact?: boolean;
}

export function EvaluationPanel({
  evaluation,
  showSolutionLogic = true,
  compact = false,
}: EvaluationPanelProps) {
  return (
    <div className="border border-[var(--border-hairline)] rounded-md bg-white overflow-hidden text-sm">
      {/* Header score strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2">
          {evaluation.isCorrect ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--status-pass)]" />
          ) : evaluation.earnedPoints > 0 ? (
            <Info className="w-4 h-4 text-[var(--status-warn)]" />
          ) : (
            <XCircle className="w-4 h-4 text-[var(--status-fail)]" />
          )}
          <span className="font-semibold text-[var(--ink-primary)]">
            Değerlendirme Özeti
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-code">
          {evaluation.tests && (
            <span className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-white">
              Test başarısı: <strong>%{evaluation.tests.passRate}</strong> ({evaluation.tests.passed}/{evaluation.tests.total})
            </span>
          )}
          <span className="px-2.5 py-1 rounded border border-[var(--accent-petrol)] bg-[var(--status-pass-bg)] text-[var(--accent-petrol)]">
            Rubrik puanı: <strong>{evaluation.rubric.earned}/{evaluation.rubric.maximum}</strong>
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Compilation errors / warnings */}
        {evaluation.compile && !evaluation.compile.available && (
          <div className="p-3 rounded border border-[var(--status-fail)] bg-[var(--status-fail-bg)] text-[var(--status-fail)] text-xs">
            <strong>Derleyici Hatası:</strong> {evaluation.compile.compilerError || 'Güvenli derleyici erişilemiyor.'}
          </div>
        )}

        {evaluation.compile && evaluation.compile.available && !evaluation.compile.success && evaluation.compile.errors.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--status-fail)]">
              Derleme Hataları (GCC)
            </h4>
            <div className="space-y-1.5">
              {evaluation.compile.errors.map((err, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded border border-[var(--status-fail)] bg-[var(--status-fail-bg)] text-xs"
                >
                  <div className="font-semibold text-[var(--status-fail)]">
                    {err.line ? `Satır ${err.line}${err.column ? `, Sütun ${err.column}` : ''}: ` : ''}
                    {err.turkishExplanation}
                  </div>
                  <div className="font-code text-[11px] text-[var(--ink-secondary)] mt-1">
                    {err.rawMessage}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Test case results */}
        {evaluation.tests && evaluation.tests.details.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
              Otomatik Test Senaryoları
            </h4>
            <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded">
              {evaluation.tests.details.map((tc) => (
                <div key={tc.testCaseId} className="p-2.5 text-xs flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--ink-primary)]">{tc.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${
                        tc.passed
                          ? 'bg-[var(--status-pass-bg)] text-[var(--status-pass)]'
                          : 'bg-[var(--status-fail-bg)] text-[var(--status-fail)]'
                      }`}
                    >
                      {tc.timedOut ? 'Süre Aşımı' : tc.passed ? 'GEÇTİ' : 'KALDI'}
                    </span>
                  </div>
                  {(!tc.passed || !compact) && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-code text-[11px] bg-[var(--bg-paper)] p-2 rounded">
                      <div>
                        <span className="text-[var(--ink-muted)] block">Girdi:</span>
                        <span className="whitespace-pre-wrap break-all">{tc.inputPreview || '(yok)'}</span>
                      </div>
                      <div>
                        <span className="text-[var(--ink-muted)] block">Beklenen:</span>
                        <span className="whitespace-pre-wrap break-all">{tc.expectedOutputPreview}</span>
                      </div>
                      <div>
                        <span className="text-[var(--ink-muted)] block">Program Çıktısı:</span>
                        <span className="whitespace-pre-wrap break-all">{tc.actualOutput || '(boş)'}</span>
                      </div>
                    </div>
                  )}
                  {tc.reason && !tc.passed && (
                    <div className="text-[11px] text-[var(--status-fail)]">{tc.reason}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rubric breakdown */}
        {!compact && evaluation.rubric.breakdown.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
              Rubrik Puan Dağılımı
            </h4>
            <div className="border border-[var(--border-hairline)] rounded overflow-hidden">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-surface)] text-left border-b border-[var(--border-hairline)]">
                    <th className="py-2 px-3 font-semibold">Ölçüt</th>
                    <th className="py-2 px-3 font-semibold">Açıklama</th>
                    <th className="py-2 px-3 font-semibold text-right">Puan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {evaluation.rubric.breakdown.map((row) => (
                    <tr key={row.rubricId}>
                      <td className="py-2 px-3 font-medium text-[var(--ink-primary)]">{row.label}</td>
                      <td className="py-2 px-3 text-[var(--ink-secondary)]">{row.rationale}</td>
                      <td className="py-2 px-3 text-right font-code font-semibold">
                        {row.earned}/{row.maximum}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AI / Algorithmic review */}
        {(evaluation.aiReview.strengths.length > 0 ||
          evaluation.aiReview.issues.length > 0 ||
          evaluation.aiReview.suggestions.length > 0) && (
          <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[var(--ink-primary)]">
                Algoritmik İnceleme ({evaluation.aiReview.provider === 'evren' ? `EVREN • ${evaluation.aiReview.model}` : 'Deterministik Akademik İnceleme'})
              </span>
              {evaluation.aiReview.needsReview && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--status-warn-bg)] text-[var(--status-warn)] border border-[var(--status-warn)]">
                  <AlertCircle className="w-3 h-3" />
                  <span>Ek İnceleme Önerilir</span>
                </span>
              )}
            </div>
            {evaluation.aiReview.warningMessage && (
              <p className="text-[var(--status-warn)] m-0">{evaluation.aiReview.warningMessage}</p>
            )}
            {evaluation.aiReview.strengths.length > 0 && (
              <div>
                <span className="font-semibold text-[var(--status-pass)]">Doğru Bölümler:</span>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[var(--ink-secondary)]">
                  {evaluation.aiReview.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {evaluation.aiReview.issues.length > 0 && (
              <div>
                <span className="font-semibold text-[var(--status-fail)]">Tespit Edilen Sorunlar:</span>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[var(--ink-secondary)]">
                  {evaluation.aiReview.issues.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {evaluation.aiReview.suggestions.length > 0 && (
              <div>
                <span className="font-semibold text-[var(--accent-petrol)]">Geliştirme Önerileri:</span>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-[var(--ink-secondary)]">
                  {evaluation.aiReview.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Error analysis & solution logic */}
        <div className="space-y-2 text-xs">
          <div className="p-3 rounded border border-[var(--border-hairline)] bg-white">
            <span className="font-semibold text-[var(--ink-primary)] block mb-1">Hata Analizi:</span>
            <p className="text-[var(--ink-secondary)] m-0 leading-relaxed">{evaluation.errorAnalysis}</p>
          </div>
          {showSolutionLogic && (
            <div className="p-3 rounded border border-[var(--border-hairline)] bg-[#F7FBF8]">
              <span className="font-semibold text-[var(--accent-petrol)] block mb-1">
                Doğru Çözümün Mantığı:
              </span>
              <p className="text-[var(--ink-primary)] m-0 whitespace-pre-line leading-relaxed">
                {evaluation.solutionLogic}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
