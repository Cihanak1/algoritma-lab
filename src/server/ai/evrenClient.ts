import { EvrenModelReviewSchema } from '../../shared/schemas.js';
import type {
  AIReviewResult,
  AskAssistantResponse,
  AssistantChatTurn,
  CompileErrorDiagnostic,
  ExamMode,
  Question,
  QuestionAnswerPayload,
  TestCaseResult,
} from '../../shared/types.js';
import { loadConfig } from '../config.js';

export interface EvrenReviewInput {
  question: Question;
  studentCode?: string;
  studentAlgorithm?: string;
  flowchartSummary?: string;
  compileSuccess?: boolean;
  diagnostics?: CompileErrorDiagnostic[];
  testResults?: TestCaseResult[];
  preferredModel?: string;
}

export interface EvrenProbeResult {
  configured: boolean;
  connectionVerified: boolean;
  availableModels: string[];
  message: string;
}

let cachedProbe: { timestamp: number; result: EvrenProbeResult } | null = null;

export async function probeEvrenConnection(forceRefresh = false): Promise<EvrenProbeResult> {
  const cfg = loadConfig();
  if (!cfg.evrenApiKey) {
    return {
      configured: false,
      connectionVerified: false,
      availableModels: [],
      message:
        'EVREN API anahtarı tanımlı değil; deterministik yerel akademik değerlendirme modu etkin (gerçek API bağlantısı doğrulanmadı).',
    };
  }

  if (!forceRefresh && cachedProbe && Date.now() - cachedProbe.timestamp < 60_000) {
    return cachedProbe.result;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${cfg.evrenBaseUrl}/v1/models`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${cfg.evrenApiKey}`,
        'x-api-key': cfg.evrenApiKey,
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const result: EvrenProbeResult = {
        configured: true,
        connectionVerified: false,
        availableModels: [],
        message: `EVREN API model sorgusu HTTP ${res.status} döndürdü.`,
      };
      cachedProbe = { timestamp: Date.now(), result };
      return result;
    }

    const data = (await res.json()) as { data?: Array<{ id?: string }> };
    const models = Array.isArray(data?.data)
      ? data.data.map((m) => m.id).filter((id): id is string => typeof id === 'string')
      : [];
    const result: EvrenProbeResult = {
      configured: true,
      connectionVerified: true,
      availableModels: models,
      message: `EVREN API bağlantısı doğrulandı (${models.length} model erişilebilir).`,
    };
    cachedProbe = { timestamp: Date.now(), result };
    return result;
  } catch (err) {
    const result: EvrenProbeResult = {
      configured: true,
      connectionVerified: false,
      availableModels: [],
      message: `EVREN API erişim hatası: ${err instanceof Error ? err.message : 'Bilinmeyen ağ hatası'}`,
    };
    cachedProbe = { timestamp: Date.now(), result };
    return result;
  }
}

function buildReviewPrompt(input: EvrenReviewInput): string {
  const { question } = input;
  const rubricText = question.rubric
    .map((r) => `- ${r.label} (${r.maxPoints} puan): ${r.description}`)
    .join('\n');

  const testSummary = input.testResults
    ? input.testResults
        .map(
          (t) =>
            `- ${t.name} [${t.category}]: ${t.passed ? 'GEÇTİ' : 'KALDI'}${t.reason ? ` (${t.reason})` : ''}`,
        )
        .join('\n')
    : 'Test çalıştırılmadı.';

  const diagSummary = input.diagnostics?.length
    ? input.diagnostics.map((d) => `Satır ${d.line ?? '?'}: ${d.rawMessage}`).join('\n')
    : 'Derleme hatası yok.';

  return [
    'Sen üniversite ABM 101 Algoritma ve Programlama (C dili, tek boyutlu diziler dahil) vize değerlendiricisisin.',
    'Düşünme adımını çok kısa tut ve doğrudan tek satırlık geçerli JSON nesnesini üret.',
    'Sadece JSON döndür; markdown kod bloğu veya fazladan metin yazma.',
    'Beklenen JSON şeması:',
    '{"strengths":["..."],"issues":["..."],"suggestions":["..."],"needsReview":false,"logicScoreRatio":0.0}',
    '',
    `Soru: ${question.title}`,
    `Açıklama: ${question.prompt}`,
    `Rubrik:\n${rubricText}`,
    input.studentCode ? `Öğrenci C Kodu:\n${input.studentCode}` : '',
    input.studentAlgorithm ? `Öğrenci Algoritması:\n${input.studentAlgorithm}` : '',
    input.flowchartSummary ? `Akış Diyagramı Özeti:\n${input.flowchartSummary}` : '',
    `Derleme Başarısı: ${input.compileSuccess ? 'Evet' : 'Hayır'}`,
    `Derleme Mesajları:\n${diagSummary}`,
    `Gerçek Test Sonuçları:\n${testSummary}`,
    '',
    'Kurallar:',
    '- Gerçek test sonuçlarını geçersiz sayma; başarısız test varken tam doğru deme.',
    '- Kısmi puanı hak eden doğru mantık adımlarını strengths içinde belirt.',
    '- İkinci sınıf mühendislik öğrencisine anlaşılır, öğretici Türkçe kullan.',
    '- Cevap anahtarını ezbere kopyalatma; farklı ama doğru C çözümlerini kabul et.',
  ]
    .filter(Boolean)
    .join('\n');
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('Yanıt içinde geçerli JSON nesnesi bulunamadı.');
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

async function callEvrenSingleModel(
  baseUrl: string,
  apiKey: string,
  model: string,
  prompt: string,
  timeoutMs = 15000,
): Promise<zInferReview> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Try OpenAI-compatible /v1/chat/completions first for lowest latency
    const chatRes = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 2000,
        temperature: 0.1,
        messages: [
          {
            role: 'system',
            content: 'Kısa ve öz düşün. Yalnızca istenen geçerli JSON nesnesini döndür.',
          },
          { role: 'user', content: prompt },
        ],
      }),
      signal: controller.signal,
    });

    if (chatRes.ok) {
      const chatPayload = (await chatRes.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawText = chatPayload.choices?.[0]?.message?.content ?? '';
      return EvrenModelReviewSchema.parse(extractJsonObject(rawText));
    }

    // Fallback to Anthropic-compatible /v1/messages endpoint
    const msgRes = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        Authorization: `Bearer ${apiKey}`,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1800,
        temperature: 0.1,
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: controller.signal,
    });

    if (msgRes.ok) {
      const payload = (await msgRes.json()) as {
        content?: Array<{ type?: string; text?: string }>;
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawText =
        payload.content?.find((c) => c.type === 'text' && typeof c.text === 'string')?.text ??
        payload.content?.find((c) => typeof c.text === 'string')?.text ??
        payload.choices?.[0]?.message?.content ??
        '';
      return EvrenModelReviewSchema.parse(extractJsonObject(rawText));
    }

    throw new Error(`EVREN HTTP ${chatRes.status}/${msgRes.status}`);
  } finally {
    clearTimeout(timer);
  }
}

type zInferReview = ReturnType<typeof EvrenModelReviewSchema.parse>;

export async function requestEvrenReview(
  input: EvrenReviewInput,
  deterministicFallback: AIReviewResult,
): Promise<{ review: AIReviewResult; latencyMs: number; logicScoreRatio?: number }> {
  const cfg = loadConfig();
  if (!cfg.evrenApiKey) {
    return {
      review: deterministicFallback,
      latencyMs: 0,
    };
  }

  const prompt = buildReviewPrompt(input);
  const modelsToTry = Array.from(
    new Set(
      [
        input.preferredModel,
        'qwen3-vl-30b',
        'gemma-4-31b',
        cfg.evrenFallbackModel,
        cfg.evrenModel,
      ].filter((m): m is string => Boolean(m)),
    ),
  );

  let lastError = '';
  const startTime = Date.now();
  const totalBudgetMs = 18000;

  for (const model of modelsToTry) {
    const remainingMs = totalBudgetMs - (Date.now() - startTime);
    if (remainingMs < 3000) break;
    try {
      const parsed = await callEvrenSingleModel(
        cfg.evrenBaseUrl,
        cfg.evrenApiKey,
        model,
        prompt,
        Math.min(15000, remainingMs),
      );
      const latencyMs = Date.now() - startTime;
      return {
        review: {
          model,
          provider: 'evren',
          connectionVerified: true,
          strengths: parsed.strengths,
          issues: parsed.issues,
          suggestions: parsed.suggestions,
          needsReview: parsed.needsReview,
        },
        latencyMs,
        logicScoreRatio: parsed.logicScoreRatio,
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Bilinmeyen model hatası';
    }
  }

  return {
    review: {
      ...deterministicFallback,
      needsReview: true,
      warningMessage: `EVREN model incelemesi alınamadı (${lastError}); deterministik analiz korundu.`,
    },
    latencyMs: Date.now() - startTime,
  };
}

export interface AskQuestionAssistantInput {
  question: Question;
  mode: ExamMode;
  userQuestion: string;
  answer?: QuestionAnswerPayload;
  history?: AssistantChatTurn[];
}

function defaultFollowUpsForType(type: Question['type']): string[] {
  if (type === 'multiple_choice') {
    return [
      'Çeldirici şıklardaki temel fark nedir?',
      'Bu soruda operatör önceliğini nasıl kontrol etmeliyim?',
      'C dilindeki ilgili kuralı kısaca özetler misin?',
    ];
  }
  if (type === 'code_output') {
    return [
      'Döngü adımlarını izleme tablosuyla nasıl takip ederim?',
      '++ / -- ve kaçış karakterleri çıktıyı nasıl etkiler?',
      'İlk adımın sonucunu doğru kurguluyor muyum?',
    ];
  }
  if (type === 'algorithm_flowchart') {
    return [
      'Karar baklavasında E ve H oklarını nereye bağlamalıyım?',
      'Döngü bitiş koşulunu akışta nasıl göstermeliyim?',
      'Sayaç/toplam ilk değerlerini hangi adımda vermeliyim?',
    ];
  }
  return [
    'Bu soruda hangi döngü ve koşul yapısını kurmalıyım?',
    'Sınır değerlerinde (0, negatif veya sınır) neye dikkat etmeliyim?',
    'Derleme/scanf format belirteçlerimde dikkat etmem gereken nokta nedir?',
  ];
}

export function buildDeterministicAssistantReply(
  input: AskQuestionAssistantInput,
): { reply: string; suggestedFollowUps: string[] } {
  const { question, mode, userQuestion, answer } = input;
  const qLower = userQuestion.toLowerCase();
  const hints: string[] = [];

  if (
    qLower.includes('&&') ||
    qLower.includes('||') ||
    qLower.includes('koşul') ||
    qLower.includes('kosul') ||
    qLower.includes('veya') ||
    qLower.includes('if') ||
    qLower.includes('else')
  ) {
    hints.push(
      'Koşul ve Mantıksal Operatör Rehberi: Bir doğrulama döngüsünde "her ikisi de doğru girilene kadar devam et" diyorsanız ters mantık kurmalısınız: kullanıcıdan hatalı veri geldiği sürece döngü dönmeli (`a != beklenen1 || b != beklenen2`). Çok dallı `if / else if / else` bloklarında ise en dar alt veya üst sınırları sırayla yazıp önceki dalın kapsadığı durumu tekrarlamayın.',
    );
  } else if (
    qLower.includes('hata') ||
    qLower.includes('derle') ||
    qLower.includes('noktalı') ||
    qLower.includes('scanf') ||
    qLower.includes('printf')
  ) {
    hints.push(
      'Derleme ve Girdi/Çıktı Kontrolü: Satır sonlarında `;` eksikliğini, `{}` parantez eşleşmesini ve `scanf` içinde değişken adının önüne `&` eklenip eklenmediğini kontrol edin (`int` için `%d`, `float` için `%f`, `double` için `%lf`). Çıktıda istenen metinle büyük/küçük harf ve `\\n` uyumunu doğrulayın.',
    );
  } else if (
    qLower.includes('döngü') ||
    qLower.includes('dongu') ||
    qLower.includes('while') ||
    qLower.includes('for')
  ) {
    hints.push(
      'Döngü Kurgusu: Sabit sayıda tekrar veya dizi gezintisi için `for`, en az bir kez çalıştırılıp doğrulama yapılacak durumlar için `do-while`, koşul baştan kontrol edilecekse `while` kullanın. Sonsuz döngüye girmemek için koşul değişkenini gövde içinde mutlaka güncelleyin.',
    );
  } else if (qLower.includes('dizi') || qLower.includes('indis') || qLower.includes('array')) {
    hints.push(
      'Tek Boyutlu Dizi Kuralı: `N` elemanlı dizide geçerli indeksler `0` ile `N - 1` arasındadır. Toplam/sayaç/en büyük değişkenlerine döngü öncesinde doğru başlangıç değeri (`0` veya `a[0]`) atamayı unutmayın.',
    );
  } else if (
    qLower.includes('akış') ||
    qLower.includes('akis') ||
    qLower.includes('diyagram') ||
    qLower.includes('karar')
  ) {
    hints.push(
      'Akış Diyagramı Kuralı: Tek `Başla` düğümünden başlayın; her Karar düğümünden mutlaka `E` (Evet) ve `H` (Hayır) etiketli iki ok çıkarın ve döngü kolunu ilgili kontrol adımına geri bağlayın.',
    );
  } else if (
    qLower.includes('sınır') ||
    qLower.includes('sinir') ||
    qLower.includes('bölme') ||
    qLower.includes('format')
  ) {
    hints.push(
      'Sınır ve Biçim Kontrolü: Tamsayı bölmesinde (`/`) ondalık kısmın atıldığını, `0` ile bölme riskini (`sayac > 0` denetimi), `<` ile `<=` sınır eşitliğini ve `printf` çıktısındaki etiket/boşluk/satır sonu (`\\n`) biçimini gözden geçirin.',
    );
  } else if (
    qLower.includes('ne yapmam') ||
    qLower.includes('nasıl başla') ||
    qLower.includes('nasil basla') ||
    qLower.includes('mantık') ||
    qLower.includes('adımlar') ||
    qLower.includes('özet')
  ) {
    if (question.hints.length > 0) {
      hints.push(`Başlangıç Yönlendirmesi: ${question.hints[0]}`);
    }
    const firstRubric = question.rubric[0];
    if (firstRubric) {
      hints.push(`İlk Odak (${firstRubric.label}): ${firstRubric.description}`);
    }
  } else {
    const rubricSummary = question.rubric
      .slice(0, 3)
      .map((r) => `${r.label} (${r.maxPoints}p)`)
      .join(', ');
    hints.push(`Odaklanmanız gereken ölçütler (${question.topic}): ${rubricSummary}.`);
    if (question.hints.length > 0) {
      hints.push(`Ek İpucu: ${question.hints[0]}`);
    }
  }

  if (question.type === 'c_coding' && answer?.code && answer.code.trim().length > 0 && !answer.code.includes('scanf')) {
    hints.push('Taslağınızda henüz `scanf` ile veri okuma görünmüyor; girdi sırasını sorudaki örnek girdiyle eşleştirin.');
  }

  if (mode === 'study' && question.hints.length > 1) {
    hints.push(`Çalışma İpucu: ${question.hints[1]}`);
  }

  return {
    reply: hints.join('\n\n'),
    suggestedFollowUps: defaultFollowUpsForType(question.type),
  };
}

function buildStudentWorkSnapshot(question: Question, answer?: QuestionAnswerPayload): string {
  if (!answer) return 'Öğrenci henüz bu soru için taslak girmedi.';
  if (question.type === 'multiple_choice') {
    return answer.selectedOptionId ? `Seçili şık: ${answer.selectedOptionId}` : 'Henüz şık seçilmedi.';
  }
  if (question.type === 'code_output') {
    return answer.outputText?.trim()
      ? `Öğrencinin yazdığı çıktı tahmini:\n${answer.outputText.slice(0, 600)}`
      : 'Henüz çıktı metni yazılmadı.';
  }
  if (question.type === 'algorithm_flowchart') {
    const alg = answer.algorithmText?.trim() || '(algoritma metni henüz boş)';
    const nodes = (answer.flowchart?.nodes ?? []).map((n) => `[${n.kind}] ${n.label}`).join(' -> ');
    return `Öğrencinin algoritması:\n${alg.slice(0, 800)}\n\nAkış düğümleri: ${nodes || '(henüz eklenmedi)'}`;
  }
  return answer.code?.trim()
    ? `Öğrencinin mevcut C kodu:\n${answer.code.slice(0, 2000)}`
    : 'Henüz C kodu yazılmadı.';
}

async function callEvrenChatText(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  timeoutMs = 9500,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const chatRes = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 900,
        temperature: 0.3,
        messages,
      }),
      signal: controller.signal,
    });

    if (chatRes.ok) {
      const payload = (await chatRes.json()) as {
        choices?: Array<{ message?: { content?: string; reasoning_content?: string } }>;
      };
      const msg = payload.choices?.[0]?.message;
      const text = (msg?.content || msg?.reasoning_content || '').trim();
      if (text.length > 0) return text;
      throw new Error('EVREN boş sohbet yanıtı döndürdü.');
    }

    if (chatRes.status === 404 || chatRes.status === 405) {
      const systemMsg = messages.find((m) => m.role === 'system')?.content ?? '';
      const nonSystem = messages.filter((m) => m.role !== 'system');
      const msgRes = await fetch(`${baseUrl}/v1/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          Authorization: `Bearer ${apiKey}`,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          system: systemMsg,
          max_tokens: 900,
          temperature: 0.3,
          messages: nonSystem,
        }),
        signal: controller.signal,
      });

      if (!msgRes.ok) {
        throw new Error(`EVREN messages endpoint HTTP ${msgRes.status}`);
      }
      const msgPayload = (await msgRes.json()) as {
        content?: Array<{ type?: string; text?: string }>;
        choices?: Array<{ message?: { content?: string; reasoning_content?: string } }>;
      };
      const fallbackMsg = msgPayload.choices?.[0]?.message;
      const text =
        msgPayload.content?.find((c) => c.type === 'text' && typeof c.text === 'string')?.text?.trim() ??
        msgPayload.content?.find((c) => typeof c.text === 'string')?.text?.trim() ??
        (fallbackMsg?.content || fallbackMsg?.reasoning_content || '').trim();
      if (text.length > 0) return text;
      throw new Error('EVREN boş yanıt döndürdü.');
    }

    throw new Error(`EVREN chat endpoint HTTP ${chatRes.status}`);
  } finally {
    clearTimeout(timer);
  }
}

function leaksDirectExamSolution(reply: string, question: Question): boolean {
  const ref = (question.referenceSolution ?? '').trim();
  if (!ref) return false;
  if (question.type === 'c_coding') {
    const normalizedReply = reply.replace(/\s+/g, '');
    const normalizedRef = ref.replace(/\s+/g, '');
    if (normalizedRef.length > 60 && normalizedReply.includes(normalizedRef.slice(0, 60))) {
      return true;
    }
    const hasMainAndReturn =
      /int\s+main\s*\(/.test(reply) && /return\s+0\s*;/.test(reply) && reply.includes('printf(');
    const fencedBlocks = reply.match(/```[\s\S]*?```/g) ?? [];
    const hasMultiLineSolutionBlock = fencedBlocks.some(
      (block) =>
        block.split(/\r?\n/).length >= 5 &&
        (block.includes('printf(') || block.includes('scanf(')),
    );
    return hasMainAndReturn || hasMultiLineSolutionBlock;
  }
  if (question.type === 'multiple_choice' && question.correctOptionId) {
    const letter = question.correctOptionId.toLowerCase();
    const leakPattern = new RegExp(
      `(?:doğru\\s+(?:cevap|şık|seçenek)|cevap)\\s*[:\\-]?\\s*${letter}\\)?\\b`,
      'i',
    );
    return leakPattern.test(reply);
  }
  return false;
}

export async function askQuestionAssistant(
  input: AskQuestionAssistantInput,
): Promise<AskAssistantResponse> {
  const cfg = loadConfig();
  const deterministic = buildDeterministicAssistantReply(input);

  if (!cfg.evrenApiKey) {
    return {
      reply: deterministic.reply,
      provider: 'local-deterministic-fallback',
      model: 'local-deterministic-fallback',
      connectionVerified: false,
      suggestedFollowUps: deterministic.suggestedFollowUps,
    };
  }

  const modeRule =
    input.mode === 'exam'
      ? 'ÖĞRENCİ ŞU AN GERÇEK SINAV MODUNDADIR. Doğrudan doğru şık harfini, tam ekran çıktısını veya çok satırlı (```c ... ```) C çözüm kodunu KESİNLİKLE verme; yalnızca metin içinde tek satırlık kısa ifadelerle (`sicil != 1453 || pin != 2024` gibi) öğrencinin takıldığı mantık veya sözdizimi noktasını açıkla.'
      : 'ÖĞRENCİ ÇALIŞMA MODUNDADIR. Takıldığı noktayı öğretici Türkçe ile adım adım açıkla ve küçük ipuçlarıyla kavrat; tek boyutlu diziler dâhil müfredat sınırını (pointer, 2B dizi, malloc, struct YOK) aşma.';

  const systemPrompt = [
    'Sen üniversite ABM 101 Algoritma ve Programlama (C dili, tek boyutlu diziler dahil) dersinin birebir akademik asistanısın.',
    'Öğrencinin sorduğu soruya DOĞRUDAN, samimi, anlaşılır ve doğal bir Türkçe ile yanıt ver. Sabit kalıp cümleler tekrarlama; tam olarak öğrencinin sorduğu noktayı açıkla.',
    modeRule,
    'Öğrencinin mevcut kod veya algoritma taslağında ilgili bir hata/eksik varsa doğrudan o satıra veya koşula işaret et. Yanıtın 2-5 cümle uzunluğunda, net ve öğretici olsun.',
    '',
    `Aktif Soru: ${input.question.title} (${input.question.points} puan • Konu: ${input.question.topic})`,
    `Soru Metni:\n${input.question.prompt.slice(0, 900)}`,
    input.question.givenCode ? `Soruda Verilen C Kodu:\n${input.question.givenCode.slice(0, 700)}` : '',
    input.question.hints[0]
      ? `Eğitmen Referans Notu (birebir kopyalama, kendi cümlelerinle mantığını kullan): ${input.question.hints[0]}`
      : '',
    `Öğrencinin Mevcut Çalışması:\n${buildStudentWorkSnapshot(input.question, input.answer)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const recentHistory = (input.history ?? []).slice(-4).map((t) => ({
    role: t.role,
    content: t.content,
  }));

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt },
    ...recentHistory,
    { role: 'user', content: input.userQuestion },
  ];

  // Prioritize accurate fast chat models first, then fall back to deeper reasoning models
  const modelsToTry = Array.from(
    new Set(
      ['auto', 'gemma-4-31b', cfg.evrenFallbackModel, cfg.evrenModel].filter(
        (m): m is string => Boolean(m),
      ),
    ),
  );

  const startTime = Date.now();
  const totalBudgetMs = 18000;

  for (const model of modelsToTry) {
    const remainingMs = totalBudgetMs - (Date.now() - startTime);
    if (remainingMs < 2500) break;
    try {
      const reply = await callEvrenChatText(
        cfg.evrenBaseUrl,
        cfg.evrenApiKey,
        model,
        messages,
        Math.min(10000, remainingMs),
      );
      if (input.mode === 'exam' && leaksDirectExamSolution(reply, input.question)) {
        const sanitized = reply
          .replace(
            /```[\s\S]*?```/g,
            '[Tam kod sınav modunda gizlendi — yukarıdaki mantık adımlarını kendi kodunuza uygulayın.]',
          )
          .trim();
        if (
          !leaksDirectExamSolution(sanitized, input.question) &&
          sanitized.replace(/\[Tam kod[^\]]*\]/g, '').trim().length >= 30
        ) {
          return {
            reply: sanitized,
            provider: 'evren',
            model,
            connectionVerified: true,
            suggestedFollowUps: deterministic.suggestedFollowUps,
          };
        }
        return {
          reply: deterministic.reply,
          provider: 'local-deterministic-fallback',
          model: 'local-deterministic-fallback',
          connectionVerified: true,
          suggestedFollowUps: deterministic.suggestedFollowUps,
        };
      }
      return {
        reply,
        provider: 'evren',
        model,
        connectionVerified: true,
        suggestedFollowUps: deterministic.suggestedFollowUps,
      };
    } catch {
      // try next model or fall back cleanly
    }
  }

  return {
    reply: deterministic.reply,
    provider: 'local-deterministic-fallback',
    model: 'local-deterministic-fallback',
    connectionVerified: false,
    suggestedFollowUps: deterministic.suggestedFollowUps,
  };
}
