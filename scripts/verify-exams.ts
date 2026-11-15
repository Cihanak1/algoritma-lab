import { EXAMS } from '../src/data/exams/index.js';
import {
  compileAndRunTestCases,
  normalizeText,
  probeCompiler,
  runSingleCProgram,
} from '../src/server/sandbox/cSandbox.js';

const FORBIDDEN_TOPICS_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: 'malloc/calloc/free', regex: /\b(malloc|calloc|realloc|free)\s*\(/ },
  { name: 'struct/union', regex: /\b(struct|union)\s+[a-zA-Z_]/ },
  { name: 'Dosya işlemleri (FILE/fopen)', regex: /\b(FILE\s*\*|fopen|fclose|fprintf|fscanf)\b/ },
  { name: '2D dizi bildirimi', regex: /\[\s*\d+\s*\]\s*\[\s*\d*\s*\]/ },
  { name: 'C++ iostream', regex: /\b(iostream|cout|cin|std::)\b/ },
];

async function main() {
  const probe = await probeCompiler();
  console.log('Derleyici durumu:', probe);
  if (!probe.available) {
    console.error('HATA: Gerçek GCC derleyicisi bulunamadı:', probe.error);
    process.exit(1);
  }

  if (EXAMS.length !== 5) {
    console.error(`HATA: 5 sınav bekleniyordu, bulunan: ${EXAMS.length}`);
    process.exit(1);
  }

  let hasError = false;
  const seenPrompts = new Set<string>();

  for (const exam of EXAMS) {
    const sum = exam.questions.reduce((acc, q) => acc + q.points, 0);
    console.log(`\n=== ${exam.id}: ${exam.title} | Soru: ${exam.questions.length} | Toplam Puan: ${sum} ===`);
    if (Math.abs(sum - 100) > 0.001) {
      console.error(`HATA: ${exam.id} toplam puanı 100 değil (${sum})`);
      hasError = true;
    }

    for (const q of exam.questions) {
      const rubricSum = q.rubric.reduce((acc, r) => acc + r.maxPoints, 0);
      if (Math.abs(rubricSum - q.points) > 0.001) {
        console.error(`HATA: ${q.id} rubrik toplamı (${rubricSum}) soru puanına (${q.points}) eşit değil!`);
        hasError = true;
      }

      const normPrompt = q.prompt.trim();
      if (seenPrompts.has(normPrompt)) {
        console.error(`HATA: ${q.id} tekrarlayan soru metni içeriyor!`);
        hasError = true;
      }
      seenPrompts.add(normPrompt);

      const codeToCheck = `${q.givenCode ?? ''}\n${q.starterCode ?? ''}\n${q.referenceSolution}`;
      for (const rule of FORBIDDEN_TOPICS_PATTERNS) {
        if (rule.regex.test(codeToCheck)) {
          console.error(`HATA: ${q.id} kapsam dışı yapı içeriyor (${rule.name})!`);
          hasError = true;
        }
      }

      if (q.type === 'multiple_choice') {
        if (!q.options || q.options.length !== 5 || !q.correctOptionId) {
          console.error(`HATA: ${q.id} geçersiz şık veya doğru cevap tanımı!`);
          hasError = true;
        } else {
          for (const opt of q.options) {
            if (opt.id !== q.correctOptionId && !q.misconceptionMap?.[opt.id]) {
              console.error(`HATA: ${q.id} şık '${opt.id}' için misconceptionMap eksik!`);
              hasError = true;
            }
          }
        }
      }

      if (q.type === 'code_output' && q.givenCode) {
        const res = await runSingleCProgram(q.givenCode, '');
        if (!res.compileSuccess) {
          console.error(`HATA: ${q.id} kod çıktısı sorusu derlenemedi:`, res.diagnostics);
          hasError = true;
        } else {
          const actual = normalizeText(res.stdout);
          const expected = normalizeText(q.expectedOutput ?? '');
          if (actual !== expected) {
            console.error(
              `HATA: ${q.id} çıktı uyuşmazlığı!\n--- GERÇEK GCC ÇIKTISI ---\n${JSON.stringify(actual)}\n--- TANIMLI BEKLENEN ---\n${JSON.stringify(expected)}`,
            );
            hasError = true;
          } else {
            console.log(`  [OK] ${q.id} (code_output) gerçek GCC ile doğrulandı.`);
          }
        }
      }

      if (q.type === 'c_coding') {
        const tests = q.testCases ?? [];
        if (tests.length < 4) {
          console.error(`HATA: ${q.id} en az 4 test senaryosu içermelidir.`);
          hasError = true;
          continue;
        }
        const run = await compileAndRunTestCases(q.referenceSolution, tests);
        if (!run.compileSuccess) {
          console.error(`HATA: ${q.id} referans çözümü derlenemedi:`, run.diagnostics);
          hasError = true;
        } else {
          const failed = run.testResults.filter((t) => !t.passed);
          if (failed.length > 0) {
            console.error(`HATA: ${q.id} referans çözümü ${failed.length} testi geçemedi:`, failed);
            hasError = true;
          } else {
            console.log(`  [OK] ${q.id} (c_coding) referans çözümü ${tests.length}/${tests.length} testten geçti.`);
          }
        }
      }
    }
  }

  if (hasError) {
    process.exit(1);
  }
  console.log('\nTÜM 5 SINAV (55 SORU) PROGRAMATİK VE DERLEYİCİ DOĞRULAMASINDAN BAŞARIYLA GEÇTİ!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
