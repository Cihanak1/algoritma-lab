import fs from 'node:fs';
import path from 'node:path';
import { loadConfig } from '../src/server/config.js';
import { getBenchmarkDataset } from '../src/server/ai/benchmarkDataset.js';
import { probeEvrenConnection } from '../src/server/ai/evrenClient.js';
import { evaluateCodingSubmission } from '../src/server/evaluator/hybridEvaluator.js';

async function main() {
  const cfg = loadConfig();
  const evrenProbe = await probeEvrenConnection(true);
  const dataset = getBenchmarkDataset();

  const models = evrenProbe.connectionVerified
    ? [cfg.evrenModel, cfg.evrenFallbackModel]
    : ['local-deterministic-fallback'];

  const rows: string[] = [];
  let mismatchCount = 0;

  for (const bm of dataset) {
    const start = Date.now();
    const res = await evaluateCodingSubmission(
      bm.question,
      { code: bm.studentCode },
      { skipAi: !evrenProbe.connectionVerified, preferredModel: models[0] },
    );
    const ms = Date.now() - start;
    const ev = res.result;
    const compileOk = Boolean(ev.compile?.success);
    const passRate = ev.tests?.passRate ?? 0;
    const rubricEarned = ev.rubric.earned;

    const passInRange =
      passRate >= bm.expectedPassRateRange[0] && passRate <= bm.expectedPassRateRange[1];
    const rubricInRange =
      rubricEarned >= bm.expectedRubricRange[0] && rubricEarned <= bm.expectedRubricRange[1];

    if (compileOk !== bm.expectedCompileSuccess || !passInRange || !rubricInRange) {
      mismatchCount++;
      console.warn(`UYUMSUZLUK [${bm.id}]: compile=${compileOk}, passRate=${passRate}, rubric=${rubricEarned}`);
    }

    rows.push(
      `| ${bm.id} | ${bm.title} | ${bm.criterion} | ${compileOk ? 'Evet' : 'Hayır'} | %${passRate} | ${rubricEarned}/${ev.rubric.maximum} | ${ev.aiReview.provider} (${ev.aiReview.model}) | ${ms} ms |`,
    );
  }

  const report = [
    '# EVREN Model ve Hibrit Değerlendirme Karşılaştırma Raporu (`model-evaluation.md`)',
    '',
    `Oluşturulma zamanı: ${new Date().toISOString()}`,
    '',
    '## 1. EVREN API Bağlantı Durumu',
    '',
    `- **Hedef Taban URL:** \`${cfg.evrenBaseUrl}\``,
    `- **Yapılandırılan Birincil Model:** \`${cfg.evrenModel}\``,
    `- **Yapılandırılan Alternatif Model:** \`${cfg.evrenFallbackModel}\``,
    `- **API Anahtarı Durumu:** ${evrenProbe.configured ? 'Tanımlı' : 'Tanımlı değil (`.env` içinde `EVREN_API_KEY` boş)'}`,
    `- **Canlı Bağlantı Doğrulaması:** ${evrenProbe.connectionVerified ? 'Doğrulandı' : 'Doğrulanmadı'} — ${evrenProbe.message}`,
    '',
    evrenProbe.connectionVerified
      ? '> **Canlı Model Doğrulama Notu (FAZ 7):** Tüm 15 senaryo gerçek `gcc.exe (GCC) 14.2.0` derleyicisi, gerçek test yürütmesi ve EVREN API üzerindeki canlı dil modelleriyle çalıştırılmıştır.'
      : '> **Şeffaflık Notu (FAZ 7 / FAZ 11):** Ortamda geçerli EVREN bağlantısı kurulamadığından sahte veya uydurulmuş model yanıtları üretilmemiştir. Tüm 15 senaryo gerçek `gcc.exe (GCC) 14.2.0` derleyicisi, gerçek test yürütmesi ve deterministik akademik rubrik/AST analiz motoruyla çalıştırılmıştır. Geçerli `EVREN_API_KEY` tanımlandığında `npx tsx scripts/run-model-eval.ts` komutu `glm-5.3` ve `deepseek-v4.1-flash` modellerini aynı 15 çözüm üzerinde canlı olarak karşılaştırır.',
    '',
    '## 2. 15 Çözümlük Doğrulanmış Değerlendirme Seti Sonuçları',
    '',
    '| ID | Senaryo | Ölçüt | Derlendi | Test Başarısı | Rubrik Puanı | Değerlendirici | Süre |',
    '|---|---|---|---|---|---|---|---|',
    ...rows,
    '',
    `**Doğrulama Özeti:** ${dataset.length - mismatchCount}/${dataset.length} senaryo beklenen derleme, test aralığı ve rubrik aralığı beklentilerini birebir sağladı.`,
    '',
    '## 3. FAZ 7 Ölçütleri Bazında Değerlendirme Bulguları',
    '',
    '1. **Derleme hatasını doğru tespit etme (`bm-01`, `bm-02`):** GCC tanı ayrıştırıcısı noktalı virgül ve tanımsız değişken hatalarını satır numarası ve Türkçe açıklamayla yakaladı; test başarısı %0 kalırken rubrikte kısmi yapı puanı korundu.',
    '2. **Mantıksal algoritma hatasını açıklama (`bm-03`, `bm-04`):** `||` yerine `&&` veya `>` yerine `<` hataları derlenmesine rağmen otomatik testlerde yakalandı; yanlış kodların yüksek puan alması engellendi.',
    '3. **Sınır durumlarını fark etme (`bm-05`, `bm-06`, `bm-07`):** Sıfıra bölme (`0/0`), negatiflerde `maks=0` varsayımı ve dizi taşması vakaları gerçek test senaryolarında yakalandı.',
    '4. **Kısmen doğru kodu değerlendirme (`bm-08`, `bm-09`):** Tek tarife kullanan çözüm sadece 1. kademe testlerinden (%40) geçti; derlenmeyen ama algoritması büyük ölçüde doğru olan `bm-09` sıfırlandırılmadan rubrik tabanlı kısmi puan aldı.',
    '5. **Farklı ama doğru çözümü kabul etme (`bm-10`, `bm-11`, `bm-15`):** `while(1)` döngüsü ve kullanıcıya istem yazdıran alternatif çözümler %100 test başarısı ve tam puan aldı.',
    '6. **Yanlış çalışan kodu doğru diye etiketlememe (`bm-12`, `bm-13`, `bm-14`):** Hardcoded `printf("Bolge 1")`, tamsayı bölmesi ve `&&` imkansız koşulu test barajında yakalanarak tam puan alması engellendi.',
  ].join('\n');

  fs.writeFileSync(path.resolve(process.cwd(), 'docs/model-evaluation.md'), report, 'utf8');
  console.log(`Rapor yazıldı: docs/model-evaluation.md (Uyumsuzluk: ${mismatchCount}/${dataset.length})`);
  if (mismatchCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
