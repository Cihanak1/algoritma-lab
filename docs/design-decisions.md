# Tasarım Kararları ve Açık Kaynak Referans Analizi (`design-decisions.md`)

Bu belge, **Algoritma Lab** arayüzünün geliştirilmesi öncesinde incelenen açık kaynak referans projeleri, kompozisyon alternatiflerini, tasarım sistemini ve erişilebilirlik standartlarını içerir.

---

## 1. FAZ 2 — Açık Kaynak Proje İncelemesi ve Lisans Değerlendirmesi

| Referans Proje | Lisans | İncelenen Özellikler | Seçilen ve Projeye Uyarlanan Yaklaşım |
|---|---|---|---|
| **FEDERIN/exam-engine-web** | MIT | Soru bankası şema ayrımı, sınav oturumu devamlılığı, cevap geçmişi ve sonuç özeti. | Soru bankası statik TypeScript/JSON modüllerinde tutulurken, oturum durumu ve cevap geçmişi SQLite (`attempts`, `answers`) üzerinde tutulacak şekilde uyarlandı. Doğrudan bağımlılık olarak eklenmedi; mimari model alındı. |
| **Hrithik-P/quiz-builder** | MIT | Geri sayım zamanlayıcısı, oturum kalıcılığı, soru gezintisi (navigasyon gridi). | Zamanlayıcı yalnızca istemci belleğinde değil, sunucudaki `started_at` + `duration_seconds` damgasına bağlı hesaplanarak sekme değiştirme ve sayfa yenilemeye dayanıklı hale getirildi. |
| **microsoft/monaco-editor** (`@monaco-editor/react`) | MIT | C dili sözdizimi vurgulama, satır numaraları, otomatik girinti, hata marker API'si. | Paket olarak kuruldu. Sınav modunda `quickSuggestions`, `suggestOnTriggerCharacters` ve otomatik tamamlama kapatılarak adil ölçme sağlandı; GCC derleyici hataları `setModelMarkers` ile satır üstünde kırmızı alt çizgi olarak gösterildi. |
| **judge0/judge0** | GPL-3.0 | İzole derleme/çalıştırma yaşam döngüsü, kaynak limitleri (`cpu_time_limit`, stdout limiti), durum kodları. | Yerel Windows/Node ortamında harici Docker bağımlılığı gerektirmeden doğrudan çalışabilmesi için Judge0'ın izolasyon modeli (`mkdtempSync` geçici çalışma dizini, ortam değişkeni temizliği, eşzamanlı çalışma semaforu, `2500ms` süre aşımı ve `64KB` çıktı sınırı) Node.js üzerinde taşınabilir `w64devkit` GCC sandbox'ı olarak uyarlandı. |
| **radix-ui/primitives** | MIT | Erişilebilir Dialog, Tabs, Select, Tooltip bileşenleri ve klavye odak yönetimi. | `@radix-ui/react-dialog`, `react-tabs`, `react-select`, `react-tooltip` doğrudan kuruldu. Sınav teslim onayı, ipucu gösterimi ve editör sekmelerinde WCAG uyumlu odak/ESC yönetimi sağlandı. |
| **tailwindlabs/tailwindcss-typography** | MIT | Akademik soru metinleri, açıklamalar ve kod dışı okuma bloklarında satır uzunluğu ve ritim. | Kuruldu; uzun soru açıklamaları ve sonuç sayfası hata analizleri `prose` tipografi ritmiyle biçimlendirildi. |
| **excalidraw/excalidraw** | MIT | Etkileşimli akış diyagramı çizim alanı. | Excalidraw genel amaçlı serbest çizim tuvali olduğundan düğüm-bağlantı topolojisini (ör. `Başla` -> `Karar E/H` -> `Döngü geri oku`) doğrudan doğrulamak ve 390px mobilde rahat kullanmak için gereksiz ağırdır. Bunun yerine **JSON düğüm + kenar grafı** üreten hafif, özel bir **SVG/HTML5 Akış Diyagramı Editörü (`FlowchartEditor.tsx`)** geliştirildi. |

---

## 2. FAZ 3 — Kompozisyon Alternatiflerinin Değerlendirilmesi

Tasarıma başlamadan önce üç farklı yerleşim kompozisyonu incelendi:

1. **Alternatif A — Klasik Tek Sütun Kağıt Formu:**
   - *Artıları:* Basılı üniversite sınav kağıdına çok benzer.
   - *Eksileri:* 20 puanlık C kodlama sorularında soru metni, rubrik, Monaco editörü ve test çıktıları alt alta bindiğinde öğrenci sürekli aşağı-yukarı kaydırma yapmak zorunda kalır.
2. **Alternatif B — Tam Ekran IDE (VS Code / LeetCode Klonu):**
   - *Artıları:* Kodlama soruları için geniştir.
   - *Eksileri:* Çoktan seçmeli, kod çıktısı ve algoritma sorularında gereksiz yan paneller oluşturur; akademik vize sınavı ciddiyetini bozarak yazılım mülakatı platformuna dönüşür.
3. **Alternatif C (SEÇİLEN) — Academic Workstation / Editorial Examination Interface:**
   - **Karar:** Soru tipine uyum sağlayan iki modlu bir çalışma yüzeyi seçildi.
   - **Ana Sayfa:** Oyun lobisi veya SaaS landing sayfası değil; kurum başlığı (ABM-101 Vize Simülatörü), sistem sağlığı şeridi ve 5 sınavın süre, zorluk, son puan ve başlat/devam et bilgilerini okunaklı satırlarda sunan **akademik sınav listesi**.
   - **Sınav Ekranı (Masaüstü `1440×900`):**
     - Üstte ince, sabit sınav başlığı + kalan süre sayacı + otomatik kayıt durumu + teslim butonu (`56px`).
     - Çoktan seçmeli ve kod çıktısı sorularında odaklı editoryal sütun + sağda sade soru navigasyonu (`240px`).
     - C kodlama ve Akış Diyagramı sorularında ise soru navigasyonu kompakt üst/sağ çekmeceye veya dar şeride alınarak **sol/orta soru metni + test/derleme paneli** ile **sağ geniş kod editörü / diyagram tuvali** yan yana konumlanır.
   - **Mobil (`390×844`):** Tek sütuna düşen düzen, üstte açılır soru gezgini, yatay taşmayı engelleyen `overflow-x: auto` kod blokları ve minimum `360px` yüksekliğe sahip dokunmatik uyumlu kod editörü.

---

## 3. Tasarım Sistemi Tokenları

### Renk Paleti (AI Slop Karşıtı Akademik Kağıt & Mürekkep)
- **Ana Kağıt Yüzeyi:** `#FAF8F5` (`--bg-paper`)
- **İkincil Panel Yüzeyi:** `#F2EFE9` (`--bg-surface`)
- **Yükseltilmiş Çalışma Yüzeyi:** `#FFFFFF` (`--bg-elevated`)
- **Ana Mürekkep Metin:** `#161615` (`--ink-primary`)
- **İkincil Metin:** `#4A4945` (`--ink-secondary`)
- **Soluk Meta / Etiket Metni:** `#757168` (`--ink-muted`)
- **Ana Vurgu (Petrol Yeşili):** `#1B4D3E` (`--accent-petrol`), hover `#143B2F`
- **Akademik Bordo (Uyarı / Vurgu):** `#8B2635` (`--accent-burgundy`)
- **Keskin Sınır Çizgileri:** `#D8D3C8` (`1px solid`, yarıçap `4px`–`6px`)
- **Durum Renkleri:** Başarılı `#1E5E3A`, Kısmi/Uyarı `#9A5B13`, Hatalı `#9E2A2B`
- **Kod Editörü (Koyu Mod Varsayılanı):** `#1A1D21` zemin, yüksek kontrastlı sözdizimi renkleri.

### Tipografi Ölçeği
- **Soru ve Arayüz Metni:** `'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif` (okunaklı, net, Türkçe karakter desteği tam)
- **Akademik Bölüm Başlıkları:** `'Source Serif 4', Georgia, serif` (sınav kağıdı karakteri)
- **Kod ve Konsol Çıktısı:** `'JetBrains Mono', 'Cascadia Code', Consolas, monospace`
- **Ölçek:** Başlık `24px/1.25`, Soru Metni `15.5px/1.65`, Kod `13.5px/1.55`, Meta Etiket `12px/1.4`.

### Erişilebilirlik ve Bileşen Durumları
- Tüm etkileşimli öğelerde `:focus-visible` `2px solid #1B4D3E` odak halkası.
- Minimum `4.5:1` metin kontrast oranı.
- `prefers-reduced-motion` desteği, süs animasyonları yok.
- Yazdırma / PDF görünümü (`@media print`) için sınav navigasyonu ve butonları gizleyen, yalnızca sonuç raporunu temiz biçimde basan özel stil kuralları.
