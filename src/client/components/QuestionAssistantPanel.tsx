import { useState, type FormEvent } from 'react';
import { HelpCircle, Send, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api.js';
import type {
  AssistantChatTurn,
  ExamMode,
  Question,
  QuestionAnswerPayload,
} from '../../shared/types.js';

interface AssistantMessageEntry {
  role: 'user' | 'assistant';
  content: string;
  provider?: 'evren' | 'local-deterministic-fallback';
  model?: string;
}

interface QuestionAssistantPanelProps {
  question: Question;
  mode: ExamMode;
  currentAnswer?: QuestionAnswerPayload;
}

function getDefaultQuickQuestions(questionType: Question['type']): string[] {
  if (questionType === 'multiple_choice') {
    return [
      'Bu soruda hangi C kuralına odaklanmalıyım?',
      'Çeldirici şıkları nasıl ayırt edebilirim?',
      'İfade davranışını adım adım nasıl izlemeliyim?',
    ];
  }
  if (questionType === 'code_output') {
    return [
      'Döngü/değişken izleme tablosuna nereden başlamalıyım?',
      '++ / -- ve kaçış karakterleri burada nasıl davranır?',
      'Koşul dallanması hangi sırayla çalışıyor?',
    ];
  }
  if (questionType === 'algorithm_flowchart') {
    return [
      'Karar baklavasında E ve H kollarını nasıl kurmalıyım?',
      'Bu problemde hangi döngü yapısını kullanmalıyım?',
      'Sayaç/toplam başlangıç değerlerini nereye koymalıyım?',
    ];
  }
  return [
    'Bu soruda hangi C döngü ve koşul yapısını kullanmalıyım?',
    'Kodumdaki sözdizimi/scanf hatasını nasıl bulurum?',
    'Sınır değerlerinde (0, negatif veya eşitlik) neye dikkat etmeliyim?',
  ];
}

export function QuestionAssistantPanel({
  question,
  mode,
  currentAnswer,
}: QuestionAssistantPanelProps) {
  const [threadsByQuestion, setThreadsByQuestion] = useState<
    Record<string, AssistantMessageEntry[]>
  >({});
  const [followUpsByQuestion, setFollowUpsByQuestion] = useState<Record<string, string[]>>({});
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messages = threadsByQuestion[question.id] ?? [];
  const quickQuestions =
    followUpsByQuestion[question.id] ?? getDefaultQuickQuestions(question.type);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (trimmed.length < 2 || loading) return;

    const priorHistory: AssistantChatTurn[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    const optimisticMessages: AssistantMessageEntry[] = [
      ...messages,
      { role: 'user', content: trimmed },
    ];

    setThreadsByQuestion((prev) => ({ ...prev, [question.id]: optimisticMessages }));
    setInputText('');
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await api.askAssistant({
        questionId: question.id,
        mode,
        userQuestion: trimmed,
        answer: currentAnswer,
        history: priorHistory.slice(-6),
      });

      setThreadsByQuestion((prev) => ({
        ...prev,
        [question.id]: [
          ...optimisticMessages,
          {
            role: 'assistant',
            content: res.reply,
            provider: res.provider,
            model: res.model,
          },
        ],
      }));
      if (res.suggestedFollowUps.length > 0) {
        setFollowUpsByQuestion((prev) => ({
          ...prev,
          [question.id]: res.suggestedFollowUps,
        }));
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Asistan yanıtı alınamadı; lütfen tekrar deneyin.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(inputText);
  };

  return (
    <section
      data-testid="question-assistant-panel"
      className="border border-[var(--border-hairline)] bg-white rounded-md p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--ink-primary)]">
            <HelpCircle className="w-3.5 h-3.5 text-[var(--accent-petrol)] shrink-0" />
            <span>Takıldığın Yeri Sor</span>
          </div>
          <p className="text-[11px] text-[var(--ink-muted)] mt-1 m-0 leading-snug">
            {mode === 'exam'
              ? 'Sınav Gözetmeni • İpucu Modu (doğrudan cevap verilmez)'
              : 'Akademik Asistan • Çalışma Modu (adım adım rehberlik)'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[10px] font-code text-[var(--ink-secondary)] shrink-0">
          <ShieldCheck className="w-3 h-3 text-[var(--accent-petrol)]" />
          <span>{question.subLabel}</span>
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-medium text-[var(--ink-secondary)]">
          Hızlı Sorular:
        </span>
        <div className="flex flex-col gap-1">
          {quickQuestions.slice(0, 3).map((qText, idx) => (
            <button
              key={idx}
              type="button"
              disabled={loading}
              onClick={() => void sendQuestion(qText)}
              className="text-left px-2.5 py-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-paper)] hover:border-[var(--accent-petrol)] text-[11px] text-[var(--ink-primary)] leading-snug transition-colors disabled:opacity-50 cursor-pointer break-words"
            >
              {qText}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation History for Current Question */}
      {messages.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5 border-t border-[var(--border-hairline)] pt-2.5">
          {messages.map((msg, idx) =>
            msg.role === 'user' ? (
              <div
                key={idx}
                className="p-2.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] whitespace-pre-wrap break-words"
              >
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-1">
                  Sorunuz
                </span>
                {msg.content}
              </div>
            ) : (
              <div
                key={idx}
                data-testid="assistant-reply"
                className="p-2.5 rounded border border-[var(--accent-petrol)] bg-[#FAF8F5] text-xs text-[var(--ink-primary)] space-y-1.5 whitespace-pre-wrap break-words"
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-code text-[var(--accent-petrol)] font-semibold">
                  <span>
                    {msg.provider === 'evren' ? `EVREN • ${msg.model}` : 'Akademik Rehber'}
                  </span>
                </div>
                <div className="leading-relaxed">{msg.content}</div>
              </div>
            ),
          )}
        </div>
      )}

      {errorMsg && (
        <div className="p-2 rounded border border-[var(--status-fail)] bg-[var(--status-fail-bg)] text-[var(--status-fail)] text-[11px]">
          {errorMsg}
        </div>
      )}

      {/* Ask Form */}
      <form onSubmit={handleSubmit} className="space-y-2 pt-1">
        <label htmlFor={`assistant-input-${question.id}`} className="sr-only">
          Takıldığınız yeri yazın
        </label>
        <textarea
          id={`assistant-input-${question.id}`}
          data-testid="assistant-input"
          rows={2}
          disabled={loading}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Örn: scanf formatı mı yanlış yoksa döngü koşulum mu?"
          className="w-full p-2 rounded border border-[var(--border-strong)] bg-[var(--bg-paper)] text-xs text-[var(--ink-primary)] leading-snug resize-y"
        />
        <button
          type="submit"
          data-testid="assistant-send"
          disabled={loading || inputText.trim().length < 2}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-petrol)] text-white hover:bg-[var(--accent-petrol-hover)] disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? 'Yanıt hazırlanıyor...' : 'Asistana Sor'}</span>
        </button>
      </form>
    </section>
  );
}
