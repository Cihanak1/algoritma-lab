import type {
  AIReviewResult,
  CompileErrorDiagnostic,
  Question,
  QuestionAnswerPayload,
  RubricBreakdownItem,
  StructuredEvaluationResult,
  TestCaseResult,
} from '../../shared/types.js';
import { requestEvrenReview } from '../ai/evrenClient.js';
import { compileAndRunTestCases } from '../sandbox/cSandbox.js';
import { analyzeFlowchartStructure } from './flowchartAnalyzer.js';

function roundPoints(val: number): number {
  return Math.round(val * 100) / 100;
}

function inspectCodeStructures(code: string) {
  const clean = code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const hasMain = /\bint\s+main\s*\(|\bmain\s*\(/.test(clean);
  const hasStdio = /#\s*include\s*<\s*stdio\.h\s*>/.test(clean);
  const hasInput = /\bscanf\s*\(/.test(clean);
  const hasOutput = /\bprintf\s*\(/.test(clean);
  const hasLoop = /\b(for|while|do)\b/.test(clean);
  const hasBranch = /\b(if|else|switch)\b/.test(clean);
  const hasArray = /\[\s*[a-zA-Z0-9_+\-*/ ]+\s*\]/.test(clean);
  const hasFloat = /\b(float|double)\b/.test(clean);
  const hasVars = /\b(int|float|double|char)\s+[a-zA-Z_]/.test(clean);
  const hasFormatPrecision = /%\.\d+f/.test(clean);
  const isStarterOnly =
    clean
      .replace(/#include\s*<stdio\.h>/g, '')
      .replace(/\bint\s+main\s*\(\s*(void)?\s*\)/g, '')
      .replace(/return\s+0\s*;/g, '')
      .replace(/\b(int|float|double)\s+[a-zA-Z0-9_,\s=[\].]+;/g, '')
      .replace(/[{}\s]/g, '').length < 15;

  return {
    hasMain,
    hasStdio,
    hasInput,
    hasOutput,
    hasLoop,
    hasBranch,
    hasArray,
    hasFloat,
    hasVars,
    hasFormatPrecision,
    isStarterOnly,
  };
}

function buildDeterministicCodingReview(
  question: Question,
  code: string,
  compileSuccess: boolean,
  compilerAvailable: boolean,
  diagnostics: CompileErrorDiagnostic[],
  tests: TestCaseResult[],
): AIReviewResult {
  const s = inspectCodeStructures(code);
  const strengths: string[] = [];
  const issues: string[] = [];
  const suggestions: string[] = [];

  if (s.isStarterOnly) {
    return {
      model: 'local-deterministic-fallback',
      provider: 'local-deterministic-fallback',
      connectionVerified: false,
      strengths: [],
      issues: ['Soru boş veya yalnızca başlangıç taslağı ile bırakılmış.'],
      suggestions: ['Sorudaki giriş (`scanf`), işlem/döngü ve çıktı (`printf`) adımlarını tamamlayın.'],
      needsReview: false,
    };
  }

  if (compileSuccess) {
    strengths.push('Kod ISO C standardında sözdizimi hatası olmadan derlendi.');
  } else if (!compilerAvailable) {
    issues.push('Sunucu üzerinde C derleyicisine ulaşılamadığı için otomatik test çalıştırılamadı.');
  } else {
    issues.push(
      `Kod derlenemedi (${diagnostics.filter((d) => d.severity === 'error').length} derleme hatası tespit edildi).`,
    );
    const firstErr = diagnostics.find((d) => d.severity === 'error');
    if (firstErr) {
      suggestions.push(
        `Satır ${firstErr.line ?? '?'}: ${firstErr.turkishExplanation}`,
      );
    }
  }

  if (s.hasInput && s.hasOutput) strengths.push('Standart girdi/çıktı (`scanf`/`printf`) yapısı kurulmuş.');
  if (s.hasLoop) strengths.push('Tekrar gerektiren adımlar için döngü yapısı kullanılmış.');
  if (s.hasBranch) strengths.push('Koşullu dallanma (`if`/`else`/`switch`) mantığı eklenmiş.');
  if (question.groupNumber >= 4 && s.hasArray) {
    strengths.push('Tek boyutlu dizi kullanımı problem gereksinimiyle uyumlu.');
  }

  const passedCount = tests.filter((t) => t.passed).length;
  const failedTests = tests.filter((t) => !t.passed);
  if (tests.length > 0) {
    if (passedCount === tests.length) {
      strengths.push(`Tüm otomatik test senaryoları (${passedCount}/${tests.length}) başarıyla geçildi.`);
    } else {
      issues.push(
        `${tests.length} test senaryosundan ${failedTests.length} tanesi başarısız oldu (${failedTests
          .map((f) => f.name)
          .slice(0, 3)
          .join(', ')}).`,
      );
      if (failedTests.some((f) => f.timedOut)) {
        suggestions.push(
          'Bazı testlerde program zaman aşımına uğradı: `do-while`/`while` döngü çıkış koşulunuzu (örn. `||` vs `&&`) ve sayaç artışını kontrol edin.',
        );
      } else {
        suggestions.push(
          'Sınır değerleri, sıfır/negatif girişleri ve çıktı biçimini (`%.2f`, etiket adları) tekrar gözden geçirin.',
        );
      }
    }
  }

  if (question.groupNumber >= 4 && !s.hasArray) {
    issues.push('Soruda tek boyutlu dizi kullanılması istenmesine rağmen dizi tanımlaması tespit edilmedi.');
    suggestions.push('Verileri tek boyutlu bir diziye (`dizi[N]`) kaydedip döngüyle işleyin.');
  }

  return {
    model: 'local-deterministic-fallback',
    provider: 'local-deterministic-fallback',
    connectionVerified: false,
    strengths,
    issues,
    suggestions,
    needsReview: !compilerAvailable,
  };
}

function evaluateMultipleChoice(
  question: Question,
  answer: QuestionAnswerPayload,
): StructuredEvaluationResult {
  const selected = answer.selectedOptionId;
  const isCorrect = Boolean(selected && selected === question.correctOptionId);
  const earnedPoints = isCorrect ? question.points : 0;

  let errorAnalysis = '';
  if (!selected) {
    errorAnalysis = 'Bu soru boş bırakıldığı için puan alınamadı.';
  } else if (isCorrect) {
    errorAnalysis = 'Doğru şık seçildi; temel C kavramı doğru yorumlanmış.';
  } else {
    const why = question.misconceptionMap?.[selected] || 'Seçilen şık C dilinin ilgili kuralıyla uyuşmuyor.';
    errorAnalysis = `Seçilen şık (${selected}) hatalı: ${why}`;
  }

  return {
    questionId: question.id,
    questionType: 'multiple_choice',
    earnedPoints,
    maxPoints: question.points,
    isCorrect,
    rubric: {
      earned: earnedPoints,
      maximum: question.points,
      breakdown: [
        {
          rubricId: question.rubric[0]?.id ?? `${question.id}-r1`,
          label: question.rubric[0]?.label ?? 'Doğru Kavram Seçimi',
          earned: earnedPoints,
          maximum: question.points,
          rationale: isCorrect ? 'Doğru şık işaretlendi.' : 'Yanlış şık seçildi veya boş bırakıldı.',
        },
      ],
    },
    aiReview: {
      model: 'deterministic-mcq',
      provider: 'local-deterministic-fallback',
      connectionVerified: false,
      strengths: isCorrect ? ['Kavram doğru uygulandı.'] : [],
      issues: isCorrect ? [] : [errorAnalysis],
      suggestions: isCorrect ? [] : [question.hints[0] ?? 'Çözüm mantığını inceleyin.'],
      needsReview: false,
    },
    errorAnalysis,
    solutionLogic: question.detailedExplanation,
  };
}

function normalizeCodeOutputAnswer(text: string, collapseSpaces: boolean): string {
  const lines = text.replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd());
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  while (lines.length > 0 && lines[0] === '') lines.shift();
  if (!collapseSpaces) return lines.join('\n');
  return lines.map((l) => l.replace(/[ \t]+/g, ' ')).join('\n');
}

function evaluateCodeOutput(
  question: Question,
  answer: QuestionAnswerPayload,
): StructuredEvaluationResult {
  const rawStudent = answer.outputText ?? '';
  const expectedRaw = question.expectedOutput ?? '';
  const collapse = question.outputTolerance?.collapseInternalSpaces ?? false;

  const studentNorm = normalizeCodeOutputAnswer(rawStudent, collapse);
  const expectedNorm = normalizeCodeOutputAnswer(expectedRaw, collapse);

  if (!studentNorm) {
    return {
      questionId: question.id,
      questionType: 'code_output',
      earnedPoints: 0,
      maxPoints: question.points,
      isCorrect: false,
      rubric: {
        earned: 0,
        maximum: question.points,
        breakdown: question.rubric.map((r) => ({
          rubricId: r.id,
          label: r.label,
          earned: 0,
          maximum: r.maxPoints,
          rationale: 'Yanıt alanı boş bırakıldı.',
        })),
      },
      aiReview: {
        model: 'deterministic-output',
        provider: 'local-deterministic-fallback',
        connectionVerified: false,
        strengths: [],
        issues: ['Ekran çıktısı yazılmamış.'],
        suggestions: ['Programın her satırını değişken tablosu çıkararak adım adım izleyin.'],
        needsReview: false,
      },
      errorAnalysis: 'Ekran çıktısı alanı boş bırakıldığı için 0 puan verildi.',
      solutionLogic: question.detailedExplanation,
    };
  }

  const exactMatch = studentNorm === expectedNorm;
  const studentLines = studentNorm.split('\n');
  const expectedLines = expectedNorm.split('\n');

  let matchedLines = 0;
  for (let i = 0; i < expectedLines.length; i++) {
    if ((studentLines[i] ?? '').replace(/\s+/g, ' ').trim() === expectedLines[i].replace(/\s+/g, ' ').trim()) {
      matchedLines++;
    }
  }

  const lineRatio = expectedLines.length > 0 ? matchedLines / expectedLines.length : 0;

  const breakdown: RubricBreakdownItem[] = question.rubric.map((r, idx) => {
    const share = idx === 0 ? lineRatio : exactMatch ? 1 : lineRatio * 0.6;
    const earned = roundPoints(r.maxPoints * share);
    return {
      rubricId: r.id,
      label: r.label,
      earned,
      maximum: r.maxPoints,
      rationale: exactMatch
        ? 'Tüm satırlar ve biçimlendirme birebir doğru.'
        : `${matchedLines}/${expectedLines.length} satır beklenen değerlerle örtüşüyor.`,
    };
  });
  const totalBreakdown = Math.min(question.points, roundPoints(breakdown.reduce((s, b) => s + b.earned, 0)));

  const errorAnalysis = exactMatch
    ? 'Ekran çıktısı birebir doğru (satır geçişleri ve sekme boşlukları dahil).'
    : `${expectedLines.length} beklenen satırdan ${matchedLines} tanesi doğru izlenmiş. ${
        studentLines.length !== expectedLines.length
          ? `Satır sayısı uyuşmuyor (yazılan: ${studentLines.length}, beklenen: ${expectedLines.length}). \\n olmayan printf çağrılarına dikkat edin.`
          : 'Ara satırlardaki değişken değişimini veya \\t sekme boşluğunu kontrol edin.'
      }`;

  return {
    questionId: question.id,
    questionType: 'code_output',
    earnedPoints: exactMatch ? question.points : totalBreakdown,
    maxPoints: question.points,
    isCorrect: exactMatch,
    rubric: {
      earned: exactMatch ? question.points : totalBreakdown,
      maximum: question.points,
      breakdown,
    },
    aiReview: {
      model: 'deterministic-output',
      provider: 'local-deterministic-fallback',
      connectionVerified: false,
      strengths: matchedLines > 0 ? [`${matchedLines}/${expectedLines.length} satır doğru tahmin edildi.`] : [],
      issues: exactMatch ? [] : [errorAnalysis],
      suggestions: exactMatch ? [] : [question.hints[0] ?? 'Değişken izleme tablosu çıkarın.'],
      needsReview: false,
    },
    errorAnalysis,
    solutionLogic: question.detailedExplanation,
  };
}

async function evaluateAlgorithmFlowchart(
  question: Question,
  answer: QuestionAnswerPayload,
  skipAi = false,
): Promise<{ result: StructuredEvaluationResult; latencyMs: number }> {
  const algText = (answer.algorithmText ?? '').trim();
  const flowchartCheck = analyzeFlowchartStructure(answer.flowchart, {
    expectedLoop: question.flowchartTask?.expectedLoop ?? true,
  });

  // 1) Algorithm text evaluation (7.5 points)
  const lowerAlg = algText
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');

  const linesCount = algText ? algText.split(/\r?\n/).filter((l) => l.trim().length > 0).length : 0;
  const hasStartEndWords = /basla/.test(lowerAlg) && /(bitir|son|dur)/.test(lowerAlg);
  const concepts = question.flowchartTask?.requiredConcepts ?? [];
  const matchedConcepts = concepts.filter((c) => lowerAlg.includes(c.toLowerCase().replace(/ı/g, 'i')));
  const conceptRatio = concepts.length > 0 ? matchedConcepts.length / concepts.length : algText.length > 40 ? 1 : 0;

  const algLogicEarned =
    algText.length === 0 ? 0 : roundPoints(4.5 * Math.min(1, conceptRatio * 0.8 + (hasStartEndWords ? 0.25 : 0)));
  const algFlowEarned =
    algText.length === 0 ? 0 : roundPoints(3.0 * Math.min(1, (linesCount >= 5 ? 0.6 : linesCount * 0.12) + conceptRatio * 0.4));

  // 2) Flowchart structural evaluation (7.5 points)
  const nodeLabelsText = (answer.flowchart?.nodes ?? []).map((n) => n.label).join(' ').toLowerCase();
  const hasMeaningfulLabels = (answer.flowchart?.nodes ?? []).length >= 4 && nodeLabelsText.length > 20;
  const structRatio = flowchartCheck.totalChecks > 0 ? flowchartCheck.passedChecks / flowchartCheck.totalChecks : 0;
  const flowBaseEarned = roundPoints(3.5 * (flowchartCheck.hasStart && flowchartCheck.hasEnd && flowchartCheck.hasReachablePathToEnd ? 1 : structRatio));
  const flowBranchEarned = roundPoints(
    4.0 * Math.min(1, structRatio * (hasMeaningfulLabels ? 1 : 0.5)),
  );

  const breakdown: RubricBreakdownItem[] = [
    {
      rubricId: question.rubric[0]?.id ?? `${question.id}-r1`,
      label: question.rubric[0]?.label ?? 'Adım Adım Algoritma Mantığı',
      earned: algLogicEarned,
      maximum: 4.5,
      rationale: algText.length === 0 ? 'Algoritma metni yazılmadı.' : `${matchedConcepts.length}/${concepts.length} temel kavram adımlarda yer alıyor.`,
    },
    {
      rubricId: question.rubric[1]?.id ?? `${question.id}-r2`,
      label: question.rubric[1]?.label ?? 'Algoritma Döngü ve Çıktı Adımları',
      earned: algFlowEarned,
      maximum: 3,
      rationale: linesCount >= 5 ? `${linesCount} adımlı sıralı algoritma yazılmış.` : 'Adım sayısı veya döngü/çıktı detayı yetersiz.',
    },
    {
      rubricId: question.rubric[2]?.id ?? `${question.id}-r3`,
      label: question.rubric[2]?.label ?? 'Akış Diyagramı Başlangıç/Bitiş ve Bağlantı Bütünlüğü',
      earned: flowBaseEarned,
      maximum: 3.5,
      rationale: flowchartCheck.hasReachablePathToEnd
        ? 'Başla düğümünden Bitir düğümüne erişilebilir akış mevcut.'
        : 'Başla-Bitir bağlantısı eksik veya kopuk düğümler var.',
    },
    {
      rubricId: question.rubric[3]?.id ?? `${question.id}-r4`,
      label: question.rubric[3]?.label ?? 'Karar Dalları (E/H) ve Döngü Geri Bağlantısı',
      earned: flowBranchEarned,
      maximum: 4,
      rationale: `${flowchartCheck.passedChecks}/${flowchartCheck.totalChecks} yapısal graf kontrolü geçildi.`,
    },
  ];

  let totalEarned = Math.min(question.points, roundPoints(breakdown.reduce((s, b) => s + b.earned, 0)));

  const deterministicReview: AIReviewResult = {
    model: 'local-deterministic-fallback',
    provider: 'local-deterministic-fallback',
    connectionVerified: false,
    strengths: [
      ...(matchedConcepts.length > 0 ? [`Algoritmada ${matchedConcepts.join(', ')} kavramları kullanılmış.`] : []),
      ...(flowchartCheck.passedChecks >= 4 ? ['Akış diyagramı yapısal graf kurallarını karşılıyor.'] : []),
    ],
    issues: flowchartCheck.notes.filter(() => flowchartCheck.passedChecks < flowchartCheck.totalChecks),
    suggestions:
      totalEarned < question.points
        ? ['Tüm karar baklavalarından Evet (E) ve Hayır (H) çıkış okları çıkarın ve döngü okunu geri bağlayın.']
        : [],
    needsReview: totalEarned > 0 && totalEarned < question.points,
  };

  let aiReview = deterministicReview;
  let latencyMs = 0;
  if (!skipAi && (algText.length > 0 || (answer.flowchart?.nodes.length ?? 0) > 0)) {
    const flowchartSummary = (answer.flowchart?.nodes ?? [])
      .map((n) => `[${n.kind}] ${n.label}`)
      .join(' -> ');
    const evrenRes = await requestEvrenReview(
      {
        question,
        studentAlgorithm: algText,
        flowchartSummary,
        compileSuccess: true,
      },
      deterministicReview,
    );
    aiReview = evrenRes.review;
    latencyMs = evrenRes.latencyMs;
    if (typeof evrenRes.logicScoreRatio === 'number' && algText.length > 10) {
      const aiAlgBoost = roundPoints(7.5 * evrenRes.logicScoreRatio);
      const currentAlg = algLogicEarned + algFlowEarned;
      if (Math.abs(aiAlgBoost - currentAlg) <= 2.5) {
        totalEarned = Math.min(question.points, roundPoints(aiAlgBoost + flowBaseEarned + flowBranchEarned));
      }
    }
  }

  return {
    latencyMs,
    result: {
      questionId: question.id,
      questionType: 'algorithm_flowchart',
      earnedPoints: totalEarned,
      maxPoints: question.points,
      isCorrect: totalEarned >= question.points * 0.85,
      rubric: {
        earned: totalEarned,
        maximum: question.points,
        breakdown,
      },
      aiReview,
      flowchartCheck,
      errorAnalysis:
        totalEarned >= question.points * 0.85
          ? 'Algoritma adımları ve akış diyagramı topolojisi problemi çözecek bütünlüğe sahip.'
          : flowchartCheck.notes.join(' '),
      solutionLogic: question.detailedExplanation,
    },
  };
}

export async function evaluateCodingSubmission(
  question: Question,
  answer: QuestionAnswerPayload,
  options?: {
    skipAi?: boolean;
    preferredModel?: string;
    gccPathOverride?: string;
    customInput?: string;
  },
): Promise<{
  result: StructuredEvaluationResult;
  latencyMs: number;
  customRunOutput?: { stdout: string; stderr: string; timedOut: boolean; exitCode: number | null };
}> {
  const code = (answer.code ?? '').trim();
  const testCases = question.testCases ?? [];
  const s = inspectCodeStructures(code);

  if (!code || s.isStarterOnly) {
    const breakdown: RubricBreakdownItem[] = question.rubric.map((r) => ({
      rubricId: r.id,
      label: r.label,
      earned: 0,
      maximum: r.maxPoints,
      rationale: 'Çözüm kodu yazılmadı veya yalnızca başlangıç taslağı bırakıldı.',
    }));
    return {
      latencyMs: 0,
      result: {
        questionId: question.id,
        questionType: 'c_coding',
        earnedPoints: 0,
        maxPoints: question.points,
        isCorrect: false,
        compile: { available: true, success: false, errors: [] },
        tests: { passed: 0, total: testCases.length, passRate: 0, details: [] },
        rubric: { earned: 0, maximum: question.points, breakdown },
        aiReview: {
          model: 'local-deterministic-fallback',
          provider: 'local-deterministic-fallback',
          connectionVerified: false,
          strengths: [],
          issues: ['Öğrenci çözüm kodu girmemiş.'],
          suggestions: ['Sorudaki adımlara uygun C kodunu yazıp test edin.'],
          needsReview: false,
        },
        errorAnalysis: 'Bu kodlama sorusu boş bırakıldığı için 0 puan verildi.',
        solutionLogic: question.detailedExplanation,
      },
    };
  }

  // Stage A & B: Real GCC compilation + test execution
  const sandboxRes = await compileAndRunTestCases(code, testCases, {
    gccPathOverride: options?.gccPathOverride,
    customInput: options?.customInput,
  });

  const passedTests = sandboxRes.testResults.filter((t) => t.passed).length;
  const totalTests = testCases.length;
  const passRate =
    sandboxRes.compilerAvailable && sandboxRes.compileSuccess && totalTests > 0
      ? Math.round((passedTests / totalTests) * 100)
      : 0;

  // Stage D: Explainable rubric scoring (never lets AI override failed tests, gives partial credit for valid algorithm structures even on compile error)
  const testRatio = sandboxRes.compileSuccess && totalTests > 0 ? passedTests / totalTests : 0;

  const logicMax = question.rubric.find((r) => r.category === 'logic')?.maxPoints ?? 4;
  const varsMax = question.rubric.find((r) => r.category === 'variables')?.maxPoints ?? 3;
  const controlMax = question.rubric.find((r) => r.category === 'control_flow')?.maxPoints ?? 5;
  const testMax = question.rubric.find((r) => r.category === 'test_accuracy')?.maxPoints ?? 6;
  const formatMax = question.rubric.find((r) => r.category === 'output_format')?.maxPoints ?? 2;

  const logicEarned = sandboxRes.compileSuccess
    ? roundPoints(logicMax * Math.max(testRatio, s.hasInput && s.hasOutput ? 0.45 : 0.2))
    : roundPoints(logicMax * ((s.hasInput ? 0.25 : 0) + (s.hasOutput ? 0.25 : 0) + (s.hasLoop || s.hasBranch ? 0.25 : 0)));

  const varsCheck =
    (s.hasVars ? 0.5 : 0) + (question.groupNumber >= 4 ? (s.hasArray ? 0.5 : 0.1) : s.hasFloat || s.hasStdio ? 0.5 : 0.25);
  const varsEarned = roundPoints(varsMax * Math.min(1, varsCheck));

  const controlCheck =
    (s.hasLoop ? 0.45 : 0) +
    (s.hasBranch ? 0.45 : 0) +
    (sandboxRes.compileSuccess && testRatio > 0 ? 0.1 + 0.4 * testRatio : 0);
  const controlEarned = sandboxRes.compileSuccess
    ? roundPoints(controlMax * (testRatio === 1 ? 1 : Math.min(0.85, controlCheck)))
    : roundPoints(controlMax * Math.min(0.6, (s.hasLoop ? 0.3 : 0) + (s.hasBranch ? 0.3 : 0)));

  const testEarned = sandboxRes.compileSuccess ? roundPoints(testMax * testRatio) : 0;
  const formatEarned = sandboxRes.compileSuccess
    ? roundPoints(formatMax * (testRatio >= 0.8 ? 1 : s.hasOutput ? Math.max(0.35, testRatio) : 0))
    : roundPoints(formatMax * (s.hasOutput ? 0.25 : 0));

  const breakdown: RubricBreakdownItem[] = question.rubric.map((r) => {
    if (r.category === 'logic') {
      return {
        rubricId: r.id,
        label: r.label,
        earned: logicEarned,
        maximum: r.maxPoints,
        rationale:
          testRatio === 1
            ? 'Algoritmik akış tüm durumlar için doğru kurgulanmış.'
            : 'Temel giriş/işlem/çıktı kurgusu kısmi olarak mevcut.',
      };
    }
    if (r.category === 'variables') {
      return {
        rubricId: r.id,
        label: r.label,
        earned: varsEarned,
        maximum: r.maxPoints,
        rationale:
          question.groupNumber >= 4 && !s.hasArray
            ? 'Tek boyutlu dizi kullanımı eksik.'
            : 'Uygun C veri türleri ve değişken tanımlamaları kullanılmış.',
      };
    }
    if (r.category === 'control_flow') {
      return {
        rubricId: r.id,
        label: r.label,
        earned: controlEarned,
        maximum: r.maxPoints,
        rationale:
          testRatio === 1
            ? 'Döngü ve koşul yapıları eksiksiz çalışıyor.'
            : 'Döngü/koşul blokları mevcut ancak sınır veya operatör hataları testlerde puan kaybettiriyor.',
      };
    }
    if (r.category === 'test_accuracy') {
      return {
        rubricId: r.id,
        label: r.label,
        earned: testEarned,
        maximum: r.maxPoints,
        rationale: !sandboxRes.compilerAvailable
          ? 'Derleyiciye ulaşılamadığı için test puanı hesaplanamadı.'
          : !sandboxRes.compileSuccess
            ? 'Derleme hatası nedeniyle otomatik testler çalıştırılamadı (0 puan).'
            : `${passedTests}/${totalTests} test senaryosu başarıyla geçildi (%${passRate}).`,
      };
    }
    return {
      rubricId: r.id,
      label: r.label,
      earned: formatEarned,
      maximum: r.maxPoints,
      rationale: s.hasOutput ? '`printf` çıktı düzeni mevcut.' : '`printf` çıktı ifadesi tespit edilmedi.',
    };
  });

  // Cap rubric total if compiler failed or tests failed so incorrect code never gets full score
  let rubricTotal = roundPoints(breakdown.reduce((acc, b) => acc + b.earned, 0));
  if (!sandboxRes.compileSuccess) {
    rubricTotal = Math.min(rubricTotal, roundPoints(question.points * 0.45));
  } else if (testRatio < 1) {
    rubricTotal = Math.min(rubricTotal, roundPoints(question.points * (0.45 + testRatio * 0.5)));
  }
  rubricTotal = Math.min(question.points, rubricTotal);

  const deterministicReview = buildDeterministicCodingReview(
    question,
    code,
    sandboxRes.compileSuccess,
    sandboxRes.compilerAvailable,
    sandboxRes.diagnostics,
    sandboxRes.testResults,
  );

  // Stage C: EVREN AI review (never overrides test results!)
  let aiReview = deterministicReview;
  let latencyMs = 0;
  if (!options?.skipAi) {
    const evrenRes = await requestEvrenReview(
      {
        question,
        studentCode: code,
        compileSuccess: sandboxRes.compileSuccess,
        diagnostics: sandboxRes.diagnostics,
        testResults: sandboxRes.testResults,
        preferredModel: options?.preferredModel,
      },
      deterministicReview,
    );
    aiReview = evrenRes.review;
    latencyMs = evrenRes.latencyMs;
  }

  let errorAnalysis = '';
  if (!sandboxRes.compilerAvailable) {
    errorAnalysis = sandboxRes.compilerError || 'Güvenli C derleyicisi kullanılamıyor.';
  } else if (!sandboxRes.compileSuccess) {
    const errList = sandboxRes.diagnostics
      .filter((d) => d.severity === 'error')
      .slice(0, 3)
      .map((d) => `Satır ${d.line ?? '?'}: ${d.turkishExplanation}`)
      .join(' ');
    errorAnalysis = `Program derlenemedi. ${errList} Doğru algoritma yapısı için kısmi rubrik puanı (${rubricTotal}/${question.points}) uygulandı.`;
  } else if (passedTests === totalTests) {
    errorAnalysis = `Program hatasız derlendi ve ${totalTests}/${totalTests} test senaryosunun tamamını (%100) geçti.`;
  } else {
    const failedSummary = sandboxRes.testResults
      .filter((t) => !t.passed)
      .map((t) => `• ${t.name}: ${t.reason || 'Beklenen çıktı üretilemedi'}`)
      .join(' ');
    errorAnalysis = `Kod derlendi ancak ${totalTests} testten ${passedTests} tanesini geçti (%${passRate}). ${failedSummary}`;
  }

  return {
    latencyMs,
    customRunOutput: sandboxRes.customRunOutput,
    result: {
      questionId: question.id,
      questionType: 'c_coding',
      earnedPoints: rubricTotal,
      maxPoints: question.points,
      isCorrect: sandboxRes.compileSuccess && passedTests === totalTests,
      compile: {
        available: sandboxRes.compilerAvailable,
        success: sandboxRes.compileSuccess,
        errors: sandboxRes.diagnostics,
        compilerError: sandboxRes.compilerError,
      },
      tests: {
        passed: passedTests,
        total: totalTests,
        passRate,
        details: sandboxRes.testResults,
      },
      rubric: {
        earned: rubricTotal,
        maximum: question.points,
        breakdown,
      },
      aiReview,
      errorAnalysis,
      solutionLogic: question.detailedExplanation,
    },
  };
}

export async function evaluateQuestionAnswer(
  question: Question,
  answer: QuestionAnswerPayload,
  options?: { skipAi?: boolean; preferredModel?: string; gccPathOverride?: string },
): Promise<{ result: StructuredEvaluationResult; latencyMs: number }> {
  if (question.type === 'multiple_choice') {
    return { result: evaluateMultipleChoice(question, answer), latencyMs: 0 };
  }
  if (question.type === 'code_output') {
    return { result: evaluateCodeOutput(question, answer), latencyMs: 0 };
  }
  if (question.type === 'algorithm_flowchart') {
    return evaluateAlgorithmFlowchart(question, answer, options?.skipAi);
  }
  const codingRes = await evaluateCodingSubmission(question, answer, options);
  return { result: codingRes.result, latencyMs: codingRes.latencyMs };
}
