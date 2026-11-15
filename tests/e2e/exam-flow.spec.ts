import { expect, test, type Page } from '@playwright/test';
import path from 'node:path';

const ARTIFACT_SCRATCH_DIR =
  'C:\\Users\\cihan\\.gemini\\antigravity\\brain\\6bbd8a90-098a-44c0-8be0-cdf1a3c528bc\\scratch';

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    dims.scrollWidth,
    `${contextLabel}: yatay taşma olmamalı (scrollWidth=${dims.scrollWidth}, clientWidth=${dims.clientWidth})`,
  ).toBeLessThanOrEqual(dims.clientWidth);
}

test.describe('Algoritma Lab Uçtan Uca Kabul Testleri', () => {
  test('Masaüstü (1440x900) tam sınav akışı: başlat, cevapla, derle, yenile, teslim et ve geçmişte gör', async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // 1. Ana sayfada 5 özgün deneme sınavı görünmeli
    for (const examId of ['exam-1', 'exam-2', 'exam-3', 'exam-4', 'exam-5']) {
      await expect(page.getByTestId(`exam-card-${examId}`)).toBeVisible();
    }
    await assertNoHorizontalOverflow(page, 'Ana sayfa masaüstü');
    await page.screenshot({
      path: path.join(ARTIFACT_SCRATCH_DIR, 'e2e-home-desktop.png'),
      fullPage: true,
    });

    // Eğer önceki kesilmiş testten kalan aktif bir oturum varsa önce onu sonlandır veya doğrudan yeni başlat
    const startBtn = page.getByTestId('start-exam-exam-1');
    if (await startBtn.isVisible()) {
      await startBtn.click();
    } else {
      await page.getByTestId('exam-card-exam-1').getByRole('button', { name: /Sınava Devam Et/i }).click();
      await page.waitForURL(/\/sinav\//);
      await page.getByTestId('open-submit-modal').click();
      await page.getByTestId('confirm-submit-exam').click();
      await page.waitForURL(/\/sonuc\//, { timeout: 60000 });
      await page.getByRole('button', { name: 'Ana Sayfaya Dön' }).click();
      await page.waitForURL('/');
      await expect(page.getByTestId('start-exam-exam-1')).toBeVisible();
      await page.getByTestId('start-exam-exam-1').click();
    }

    await page.waitForURL(/\/sinav\//);
    const timer = page.getByTestId('exam-timer');
    await expect(timer).toBeVisible();
    const t1 = await timer.textContent();

    // 2. Soru 1a-1 (Çoktan seçmeli) cevapla
    await page.getByTestId('mcq-exam-1-q1a-1-a').click();
    await expect(page.locator('input[name="mcq-exam-1-q1a-1"][value="a"]')).toBeChecked();

    // 3. Soru 1b-1 (Kod çıktısı) cevapla
    await page.getByTestId('nav-q-1b-1').click();
    const outputArea = page.getByTestId('code-output-input-exam-1-q1b-1');
    await outputArea.fill('Adim=2 Sonuc=14');

    // 4. Soru 2 (Algoritma ve Akış Diyagramı) cevapla + düğüm ekle
    await page.getByTestId('nav-q-2').click();
    const algArea = page.getByTestId('algorithm-input-exam-1-q2');
    await algArea.fill('Adım 1: Başla\nAdım 2: Sayıyı oku\nAdım 3: Basamak toplamını hesapla\nAdım 4: Bitir');
    await page.getByRole('button', { name: 'İşlem', exact: true }).click();
    await expect(page.getByText('Seçili (İşlem):')).toBeVisible();

    // 5. Soru 3 (C kodlama) ekranına geç, Monaco Editor ve GCC sandbox kontrolü yap
    await page.getByRole('button', { name: '3', exact: true }).click();
    await expect(page.locator('.monaco-editor')).toBeVisible();
    await assertNoHorizontalOverflow(page, 'Sınav C kodlama masaüstü');

    // Monaco editörüne gerçek C çözümü yazıp gerçek GCC sandbox ile test et
    await page.locator('.monaco-editor .view-lines').click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.insertText(`#include <stdio.h>
int main(void) {
    int sicil, pin, en, boy, yukseklik, hacim;
    do {
        if (scanf("%d %d", &sicil, &pin) != 2) return 0;
    } while (sicil != 1453 || pin != 2024);
    if (scanf("%d %d %d", &en, &boy, &yukseklik) != 3) return 0;
    hacim = en * boy * yukseklik;
    if (hacim <= 15) printf("Bolge 1\\n");
    else if (hacim <= 40) printf("Bolge 2\\n");
    else if (hacim <= 75) printf("Bolge 3\\n");
    else printf("Bolge 4\\n");
    return 0;
}`);

    const runCodeBtn = page.getByTestId('run-code-exam-1-q3');
    await runCodeBtn.click();
    await expect(page.getByText('Değerlendirme Özeti')).toBeVisible({ timeout: 40000 });
    await expect(page.getByRole('heading', { name: 'Otomatik Test Senaryoları' })).toBeVisible();
    await expect(page.getByText('Test başarısı: %100')).toBeVisible();

    // Sağ paneldeki "Takıldığın Yeri Sor" asistanı sınav modunda da kullanılabilir olmalı
    await expect(page.getByTestId('question-assistant-panel')).toBeVisible();
    await page.getByTestId('assistant-input').fill('Bu soruda hangi döngüyü kullanmalıyım?');
    await page.getByTestId('assistant-send').click();
    await expect(page.getByTestId('assistant-reply').first()).toBeVisible({ timeout: 35000 });
    await assertNoHorizontalOverflow(page, 'Sınav C kodlama + asistan masaüstü');

    await page.screenshot({
      path: path.join(ARTIFACT_SCRATCH_DIR, 'e2e-exam-coding-desktop.png'),
      fullPage: true,
    });

    // Süre gerçekten azalıyor olmalı (veya aktif kalmalı)
    await page.waitForTimeout(1200);
    const t2 = await timer.textContent();
    expect(t2).not.toEqual(t1);

    // 6. Sayfa yenilendiğinde oturum ve kayıtlı cevaplar korunmalı
    await page.reload();
    await expect(page.getByTestId('exam-timer')).toBeVisible();
    await expect(page.locator('input[name="mcq-exam-1-q1a-1"][value="a"]')).toBeChecked();
    await page.getByTestId('nav-q-1b-1').click();
    await expect(page.getByTestId('code-output-input-exam-1-q1b-1')).toHaveValue('Adim=2 Sonuc=14');

    // 7. Sınavı onay penceresi üzerinden teslim et
    await page.getByTestId('open-submit-modal').click();
    await expect(page.getByText('Cevaplanmayan Sorular')).toBeVisible();
    await page.getByTestId('confirm-submit-exam').click();

    // 8. Sonuç ekranı kontrolü ve yenilemede kalıcılık
    await page.waitForURL(/\/sonuc\//, { timeout: 75000 });
    await expect(page.getByTestId('total-score')).toBeVisible();
    await expect(page.getByTestId('result-question-exam-1-q1a-1')).toBeVisible();
    await expect(page.getByTestId('result-question-exam-1-q3')).toBeVisible();

    await page.screenshot({
      path: path.join(ARTIFACT_SCRATCH_DIR, 'e2e-result-desktop.png'),
      fullPage: false,
    });

    const totalScoreText = await page.getByTestId('total-score').textContent();
    await page.reload();
    await expect(page.getByTestId('total-score')).toHaveText(totalScoreText ?? '');

    // 9. Ana sayfaya dönüp Sınav Geçmişi sekmesinde tamamlanan oturumu doğrula
    await page.getByRole('button', { name: 'Ana Sayfaya Dön' }).click();
    await page.waitForURL('/');
    await page.getByRole('tab', { name: /Sınav Geçmişi/i }).click();
    await expect(page.locator('table tbody tr').first()).toContainText('Deneme 1');
  });

  test('Mobil (390x844) düzeni yatay taşma üretmez ve çalışma modu sorunsuz çalışır', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByTestId('exam-card-exam-2')).toBeVisible();
    await assertNoHorizontalOverflow(page, 'Ana sayfa mobil');

    // Çalışma modunda Deneme 2 başlat
    const startStudyBtn = page.getByTestId('start-study-exam-2');
    if (await startStudyBtn.isVisible()) {
      await startStudyBtn.click();
    } else {
      await page.getByTestId('exam-card-exam-2').getByRole('button', { name: /Çalışmaya Devam Et/i }).click();
    }

    await page.waitForURL(/\/sinav\//);
    await assertNoHorizontalOverflow(page, 'Sınav ekranı mobil (MCQ)');

    // Mobil soru navigasyon menüsünü aç ve 3. soruya (C kodlama) geç
    await page.getByRole('button', { name: /Soru \d+\/\d+/i }).click();
    await page.getByRole('button', { name: '3', exact: true }).click();
    await expect(page.locator('.monaco-editor')).toBeVisible();
    await assertNoHorizontalOverflow(page, 'Sınav ekranı mobil (C kodlama)');

    await page.screenshot({
      path: path.join(ARTIFACT_SCRATCH_DIR, 'e2e-mobile-exam.png'),
      fullPage: true,
    });

    // Çalışmayı bitir ve sonuç sayfasını mobil boyutta doğrula
    await page.getByTestId('open-submit-modal').click();
    await page.getByTestId('confirm-submit-exam').click();
    await page.waitForURL(/\/sonuc\//, { timeout: 35000 });
    await expect(page.getByTestId('total-score')).toBeVisible();
    await assertNoHorizontalOverflow(page, 'Sonuç ekranı mobil');
  });
});
