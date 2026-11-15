import { afterEach, describe, expect, it, vi } from 'vitest';
import { EXAMS, getQuestionById } from '../../src/data/exams/index.js';
import { StructuredEvaluationSchema } from '../../src/shared/schemas.js';
import { analyzeFlowchartStructure } from '../../src/server/evaluator/flowchartAnalyzer.js';
import {
  evaluateCodingSubmission,
  evaluateQuestionAnswer,
} from '../../src/server/evaluator/hybridEvaluator.js';
import {
  compileAndRunTestCases,
  normalizeText,
  probeCompiler,
  runSingleCProgram,
} from '../../src/server/sandbox/cSandbox.js';

const FORBIDDEN_PATTERNS = [
  /\b(malloc|calloc|realloc|free)\s*\(/,
  /\b(struct|union)\s+[a-zA-Z_]/,
  /\b(FILE\s*\*|fopen|fclose|fprintf|fscanf)\b/,
  /\[\s*\d+\s*\]\s*\[\s*\d*\s*\]/,
  /\b(iostream|cout|cin|std::)\b/,
];

describe('FAZ 4 & 12 — Sınav Bütünlüğü, Müfredat Kapsamı ve Referans Doğrulama', () => {
  it('tam olarak 5 sınav bulunmalı ve her biri tam 100 puan olmalıdır', () => {
    expect(EXAMS).toHaveLength(5);
    for (const exam of EXAMS) {
      const sum = exam.questions.reduce((acc, q) => acc + q.points, 0);
      expect(sum).toBe(100);
      expect(exam.totalPoints).toBe(100);
      expect(exam.questions).toHaveLength(11);
    }
  });

  it('hiçbir sınavda tekrar eden soru veya kapsam dışı konu bulunmamalıdır', () => {
    const prompts = new Set<string>();
    for (const exam of EXAMS) {
      for (const q of exam.questions) {
        expect(prompts.has(q.prompt.trim())).toBe(false);
        prompts.add(q.prompt.trim());

        const textToScan = `${q.givenCode ?? ''}\n${q.starterCode ?? ''}\n${q.referenceSolution}`;
        for (const regex of FORBIDDEN_PATTERNS) {
          expect(regex.test(textToScan), `${q.id} kapsam dışı yapı içeriyor`).toBe(false);
        }

        const rubricSum = q.rubric.reduce((acc, r) => acc + r.maxPoints, 0);
        expect(rubricSum).toBe(q.points);
      }
    }
  });

  it('tüm çoktan seçmeli sorular tek doğru cevaba ve yanılgı açıklamalarına sahip olmalıdır', () => {
    for (const exam of EXAMS) {
      for (const q of exam.questions.filter((item) => item.type === 'multiple_choice')) {
        expect(q.options).toHaveLength(5);
        expect(q.correctOptionId).toBeDefined();
        for (const opt of q.options!) {
          if (opt.id !== q.correctOptionId) {
            expect(q.misconceptionMap?.[opt.id]).toBeTruthy();
          }
        }
      }
    }
  });

  it('tüm kod çıktısı soruları gerçek GCC ile derlenip beklenen çıktıyı üretmelidir', async () => {
    const probe = await probeCompiler();
    expect(probe.available).toBe(true);

    for (const exam of EXAMS) {
      for (const q of exam.questions.filter((item) => item.type === 'code_output')) {
        const res = await runSingleCProgram(q.givenCode!, '');
        expect(res.compileSuccess, `${q.id} derlenemedi`).toBe(true);
        expect(normalizeText(res.stdout)).toBe(normalizeText(q.expectedOutput!));
      }
    }
  });

  it('tüm C kodlama sorularının referans çözümleri derlenip 100% test başarısı almalıdır', async () => {
    for (const exam of EXAMS) {
      for (const q of exam.questions.filter((item) => item.type === 'c_coding')) {
        const run = await compileAndRunTestCases(q.referenceSolution, q.testCases ?? []);
        expect(run.compileSuccess, `${q.id} referans çözümü derlenemedi`).toBe(true);
        for (const tc of run.testResults) {
          expect(tc.passed, `${q.id} -> ${tc.name} başarısız: ${tc.reason}`).toBe(true);
        }
      }
    }
  });
});

describe('FAZ 8, 9, 12 — Hibrit Değerlendirme, Sandbox Güvenliği ve Dayanıklılık', () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.EVREN_API_KEY;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) {
      delete process.env.EVREN_API_KEY;
    } else {
      process.env.EVREN_API_KEY = originalKey;
    }
    vi.restoreAllMocks();
  });

  it('C kodunda sözdizimi hatası olduğunda satır bilgisi, Türkçe açıklama ve kısmi rubrik puanı üretir', async () => {
    const q = getQuestionById('exam-1-q3')!;
    const brokenCode = `#include <stdio.h>
int main(void) {
    int sicil, pin, en, boy, yukseklik, hacim;
    do {
        scanf("%d %d", &sicil, &pin);
    } while (sicil != 1453 || pin != 2024)
    scanf("%d %d %d", &en, &boy, &yukseklik);
    hacim = en * boy * yukseklik;
    if (hacim <= 15) printf("Bolge 1\\n");
    return 0;
}`;
    const { result } = await evaluateCodingSubmission(q, { code: brokenCode }, { skipAi: true });
    expect(StructuredEvaluationSchema.safeParse(result).success).toBe(true);
    expect(result.compile?.success).toBe(false);
    expect(result.compile?.errors.length).toBeGreaterThan(0);
    expect(result.compile?.errors[0].line).toBeTruthy();
    expect(result.compile?.errors[0].turkishExplanation.length).toBeGreaterThan(10);
    expect(result.tests?.passRate).toBe(0);
    expect(result.rubric.earned).toBeGreaterThan(0);
    expect(result.rubric.earned).toBeLessThan(10);
  });

  it('C kodunda sonsuz döngü olduğunda sandbox zaman aşımı devreye girer ve güvenli sonlandırır', async () => {
    const q = getQuestionById('exam-1-q3')!;
    const infiniteLoopCode = `#include <stdio.h>
int main(void) {
    int x = 0;
    scanf("%d", &x);
    while (x >= 0) { x = (x + 1) % 10; }
    printf("%d\\n", x);
    return 0;
}`;
    const run = await compileAndRunTestCases(infiniteLoopCode, q.testCases!.slice(0, 1), {
      timeoutMsOverride: 700,
    });
    expect(run.compileSuccess).toBe(true);
    expect(run.testResults[0].timedOut).toBe(true);
    expect(run.testResults[0].passed).toBe(false);
  });

  it('kod doğru derlenip yanlış sonuç ürettiğinde test başarısı 0 olur ve tam puan verilmez', async () => {
    const q = getQuestionById('exam-1-q4')!;
    const wrongLogic = `#include <stdio.h>
int main(void) {
    float olcum[8], esik;
    for (int i = 0; i < 8; i++) scanf("%f", &olcum[i]);
    scanf("%f", &esik);
    printf("Ortalama=-999.00\\n");
    return 0;
}`;
    const { result } = await evaluateCodingSubmission(q, { code: wrongLogic }, { skipAi: true });
    expect(result.compile?.success).toBe(true);
    expect(result.tests?.passRate).toBe(0);
    expect(result.rubric.earned).toBeLessThan(12);
    expect(result.isCorrect).toBe(false);
  });

  it('farklı yöntemle (while + istem metinleri) doğru sonuç üreten kod tam puan alır', async () => {
    const q = getQuestionById('exam-1-q4')!;
    const altCode = `#include <stdio.h>
int main(void) {
    float olcum[8], yuksek[8], esik, top = 0;
    int i = 0, k = 0;
    while (i < 8) {
        printf("Olcum giriniz: ");
        scanf("%f", &olcum[i]);
        i++;
    }
    scanf("%f", &esik);
    for (i = 0; i < 8; i++) {
        if (olcum[i] > esik) {
            yuksek[k++] = olcum[i];
            top += olcum[i];
        }
    }
    if (k == 0) printf("Bulunamadi\\nOrtalama=0.00\\n");
    else {
        for (i = 0; i < k; i++) printf("%.2f ", yuksek[i]);
        printf("\\nOrtalama=%.2f\\n", top / k);
    }
    return 0;
}`;
    const { result } = await evaluateCodingSubmission(q, { code: altCode }, { skipAi: true });
    expect(result.tests?.passRate).toBe(100);
    expect(result.rubric.earned).toBe(20);
    expect(result.isCorrect).toBe(true);
  });

  it('kod bazı testleri geçip sınır değerlerde kaldığında kısmi puan ve test yüzdesi tutarlıdır', async () => {
    const q = getQuestionById('exam-1-q4')!;
    const missingZeroGuard = `#include <stdio.h>
int main(void) {
    float olcum[8], yuksek[8], esik, top = 0;
    int i, sayac = 0;
    for (i = 0; i < 8; i++) scanf("%f", &olcum[i]);
    scanf("%f", &esik);
    for (i = 0; i < 8; i++) {
        if (olcum[i] > esik) {
            yuksek[sayac++] = olcum[i];
            top += olcum[i];
        }
    }
    for (i = 0; i < sayac; i++) printf("%.2f ", yuksek[i]);
    printf("\\nOrtalama=%.2f\\n", top / sayac);
    return 0;
}`;
    const { result: r1 } = await evaluateCodingSubmission(q, { code: missingZeroGuard }, { skipAi: true });
    const { result: r2 } = await evaluateCodingSubmission(q, { code: missingZeroGuard }, { skipAi: true });
    // Deterministic consistency: same answer at different times receives identical score
    expect(r1.rubric.earned).toBe(r2.rubric.earned);
    expect(r1.tests?.passRate).toBe(80);
    expect(r1.rubric.earned).toBeGreaterThan(12);
    expect(r1.rubric.earned).toBeLessThan(20);
  });

  it('EVREN API yanıt vermezse veya geçersiz JSON dönerse sistem çökmez ve test sonuçlarını korur', async () => {
    process.env.EVREN_API_KEY = 'dummy-test-key';
    const q = getQuestionById('exam-1-q3')!;

    // Scenario 9: Network timeout / rejection
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('ETIMEDOUT')) as unknown as typeof fetch;
    const res1 = await evaluateCodingSubmission(q, { code: q.referenceSolution }, { skipAi: false });
    expect(res1.result.tests?.passRate).toBe(100);
    expect(res1.result.rubric.earned).toBe(20);
    expect(res1.result.aiReview.needsReview).toBe(true);

    // Scenario 10: Invalid non-JSON response
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ content: [{ type: 'text', text: 'Gecersiz JSON metni {{{' }] }),
    }) as unknown as typeof fetch;
    const res2 = await evaluateCodingSubmission(q, { code: q.referenceSolution }, { skipAi: false });
    expect(res2.result.tests?.passRate).toBe(100);
    expect(res2.result.aiReview.provider).toBe('local-deterministic-fallback');
    expect(res2.result.aiReview.needsReview).toBe(true);
  });

  it('güvenli derleyiciye ulaşılamadığında test başarı yüzdesi uydurulmaz', async () => {
    const q = getQuestionById('exam-1-q3')!;
    const { result } = await evaluateCodingSubmission(
      q,
      { code: q.referenceSolution },
      { skipAi: true, gccPathOverride: 'C:\\nonexistent\\gcc.exe' },
    );
    expect(result.compile?.available).toBe(false);
    expect(result.compile?.success).toBe(false);
    expect(result.tests?.passRate).toBe(0);
    expect(result.aiReview.needsReview).toBe(true);
  });

  it('akış diyagramı yapısal denetleyicisi referans grafı geçer ve kopuk/eksik dalları yakalar', async () => {
    const q = getQuestionById('exam-1-q2')!;
    const validRes = await evaluateQuestionAnswer(
      q,
      {
        algorithmText: q.referenceSolution,
        flowchart: q.flowchartTask!.referenceFlowchart,
      },
      { skipAi: true },
    );
    expect(validRes.result.flowchartCheck?.passedChecks).toBe(5);
    expect(validRes.result.earnedPoints).toBeGreaterThanOrEqual(13);

    const brokenCheck = analyzeFlowchartStructure(
      {
        nodes: [
          { id: 'a', kind: 'start', label: 'Başla', x: 0, y: 0 },
          { id: 'b', kind: 'decision', label: 'x > 0', x: 0, y: 100 },
          { id: 'c', kind: 'end', label: 'Bitir', x: 0, y: 200 },
        ],
        edges: [{ id: 'e1', from: 'a', to: 'b', label: '' }],
      },
      { expectedLoop: true },
    );
    expect(brokenCheck.hasReachablePathToEnd).toBe(false);
    expect(brokenCheck.decisionsMissingBranches).toContain('b');
    expect(brokenCheck.hasLoopBackEdge).toBe(false);
  });
});
