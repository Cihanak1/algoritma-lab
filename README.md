# Algoritma Lab — C Programlama Vize Simülatörü

Üniversite **ABM 101 (Algoritma ve Programlama — C Dili)** vize sınavına hazırlanan öğrenciler için geliştirilmiş, kaynak çıkmış sınav yapısını esas alan, **5 özgün 100 puanlık deneme sınavı** içeren ve gönderilen C kodlarını gerçek C derleyicisi (`gcc.exe (GCC) 14.2.0`) üzerinden otomatik değerlendiren tam kapsamlı web uygulamasıdır.

---

## 1. Özellikler

- **5 Özgün Vize Denemesi (`exam-1` – `exam-5`)**: Her biri tam 100 puanlık, 11 soruluk (5 çoktan seçmeli, 2 kod çıktısı, 1 algoritma + etkileşimli akış diyagramı, 3 senaryo/dizi tabanlı C kodlama sorusu) 55 özgün soru.
- **İki Ayrı Mod**:
  - **Gerçek Sınav Modu**: Kalıcı geri sayım sayacı, otomatik kaydetme (sayfa yenileme veya sekme değişiminde veri kaybı olmaz), süre dolduğunda sunucu taraflı otomatik teslim, cevaplanmayan sorular onay penceresi ve sınav sırasında çözüm/gizli testlerin sunucu tarafında gizlenmesi (`sanitizeQuestionForActiveExam`).
  - **Çalışma Modu**: Süre baskısı olmadan kademeli ipucu, anında soru kontrolü, ayrıntılı rubrik + çözüm mantığı inceleme ve konu bazlı zayıf alan takibi (`SQLite`).
- **Gerçek C Derleme ve Test Motoru**: İzole geçici dizinde `gcc.exe -std=gnu11` ile derleme, 5'er standart/sınır/kritik test senaryosu çalıştırma, isteğe bağlı özel `stdin` çalıştırma ve Türkçe derleme hatası açıklamaları.
- **Etkileşimli Akış Diyagramı Editörü**: Başla / Bitir / Giriş-Çıkış / İşlem / Karar düğümleri, `E`/`H` dallanmaları, döngü geri bağlantısı ve sunucu tarafında yapısal graf topoloji doğrulaması (`flowchartAnalyzer.ts`).
- **EVREN API + Deterministik Hibrit Değerlendirme**: `EVREN_API_KEY` tanımlandığında birincil (`glm-5.3`) ve yedek (`deepseek-v4.1-flash`) modellerle rubrik odaklı kod/algoritma incelemesi yapar. Anahtar tanımlı olmadığında veya API erişilemez olduğunda sahte model yanıtı üretmeden gerçek GCC test sonuçları ve deterministik rubrik/AST motoruyla şeffaf biçimde çalışır.

---

## 2. Müfredat Sınırı

Tüm sorular ve değerlendirme kuralları **tek boyutlu diziler dâhil, tek boyutlu dizilere kadar** olan ABM 101 vize müfredatıyla sınırlıdır:

- **Kapsam İçi**: Algoritma ve akış diyagramı, `printf`/`scanf`, format belirteçleri, kaçış karakterleri, operatör önceliği, `++`/`--`, tür dönüşümleri, `if/else if/else`, `switch-case`, `for`/`while`/`do-while`, `break`/`continue`, iç içe döngüler, basamak/sayısal algoritmalar, tek boyutlu diziler ve paralel 1B diziler.
- **Kapsam Dışı**: 2 boyutlu/çok boyutlu diziler (`algo çıkmış.pdf` Soru 5 dahil kapsam dışı bırakılmıştır), pointer'lar, `malloc`/`calloc`/`free`, `struct`/`union`, dosya işlemleri, özyineleme (recursion) ve C++ özellikleri.

Ayrıntılı analiz belgeleri `docs/` altındadır:
- `docs/pdf-analysis.md` — Çıkmış sınav PDF'sinin yüksek çözünürlüklü sayfa ve kırpım analizi (sözdizimi/mantık hataları dahil)
- `docs/curriculum-scope.md` — Müfredat kapsam matrisi
- `docs/question-blueprint.md` — 5 deneme sınavının kazanım ve zorluk planı
- `docs/design-decisions.md` — Referans incelemeleri ve *Academic Workstation* tasarım sistemi
- `docs/model-evaluation.md` — 15 senaryoluk değerlendirme kıyaslama raporu

---

## 3. Teknik Mimari

| Katman | Teknoloji / Bileşen |
| --- | --- |
| **İstemci (Frontend)** | React 19, TypeScript (strict), Vite 7, Tailwind CSS v4, `@tailwindcss/typography`, Radix UI (`Dialog`, `Select`, `Tabs`, `Tooltip`), `@monaco-editor/react` + yerel `monaco-editor` paketi |
| **Sunucu (Backend)** | Express 5, TypeScript (`tsx`), Zod, Node yerleşik `node:sqlite` (`DatabaseSync`) |
| **C Sandbox** | Taşınabilir `w64devkit` (`gcc.exe (GCC) 14.2.0`), `-std=gnu11 -lm`, süreç eşzamanlılık semaforu |
| **Test & Doğrulama** | Vitest (birim + REST API entegrasyon), Playwright Chromium (1440×900 masaüstü + 390×844 mobil), ESLint 9, TypeScript `tsc --noEmit` |

---

## 4. Kurulum ve Çalıştırma

### Ön Koşullar
- **Node.js**: v22+ (yerleşik `node:sqlite` desteği için; bu proje Node v26.13.0 ile doğrulanmıştır)
- **C Derleyicisi**: Varsayılan olarak `.tools/w64devkit/bin/gcc.exe` kullanılır (veya `.env` içinden `GCC_PATH` sistem `gcc` yoluna ayarlanabilir)

### Adımlar

```bash
# 1. Bağımlılıkları yükleyin
npm install

# 2. Ortam değişkenleri şablonunu kopyalayın (isteğe bağlı EVREN_API_KEY ekleyin)
cp .env.example .env

# 3. Geliştirme ortamını başlatın (API :3001 + Vite :5173)
npm run dev
```

Üretim derlemesi ve tek sunucudan servis:

```bash
npm run build
npm start
```

Üretim modunda `src/server/index.ts`, `dist/` klasörü mevcutsa derlenen istemci dosyalarını `http://127.0.0.1:3001` üzerinden sunar.

---

## 5. Ortam Değişkenleri (`.env`)

| Değişken | Varsayılan Değer | Açıklama |
| --- | --- | --- |
| `PORT` | `3001` | Backend API portu (`127.0.0.1`) |
| `SQLITE_DB_PATH` | `./data/algoritma-lab.sqlite` | Oturum, cevap, değerlendirme ve zayıf konu geçmişi veritabanı |
| `GCC_PATH` | `.tools/w64devkit/bin/gcc.exe` | Kullanılacak `gcc` derleyici ikilisi |
| `SANDBOX_TIMEOUT_MS` | `2500` | Test çalıştırma başına zaman aşımı sınırı (ms) |
| `SANDBOX_MAX_CONCURRENT` | `4` | Eşzamanlı derleme/çalıştırma üst sınırı |
| `EVREN_BASE_URL` | `https://evren-llmapi.ssyz.org.tr` | EVREN OpenAI-uyumlu API taban adresi |
| `EVREN_API_KEY` | *(boş)* | Boşsa canlı EVREN API çağrısı yapılmaz; gerçek GCC + deterministik akademik motor çalışır |
| `EVREN_MODEL` | `glm-5.3` | Birincil inceleme modeli |
| `EVREN_FALLBACK_MODEL` | `deepseek-v4.1-flash` | Yedek hızlı inceleme modeli |

---

## 6. Güvenlik Önlemleri

- **Soru ve Cevap Gizliliği**: Aktif `exam` modundaki oturumlarda sunucu `correctOptionId`, `misconceptionMap`, `referenceSolution`, `detailedExplanation`, gizli testler (`isHidden`) ve `referenceFlowchart` verilerini istemciye göndermez.
- **C Sandbox Kısıtlamaları (`src/server/sandbox/cSandbox.ts`)**:
  - Yerel dosya ekleme (`#include "..."`) ve sistem/ağ başlıkları (`windows.h`, `unistd.h`, `sys/socket.h`, `winsock*.h`, `process.h`, `fcntl.h`, `dirent.h`, `dlfcn.h`) derleme öncesi reddedilir.
  - Süreç/dosya sistemi çağrıları (`system`, `popen`, `WinExec`, `ShellExecute`, `CreateProcess`, `fork`, `exec*`, `fopen`, `freopen`, `remove`, `rename`) engellenir.
  - Kabuk (`shell`) açılmadan `execFile` / `spawn` kullanılır; derleme (`6000 ms`) ve yürütme (`SANDBOX_TIMEOUT_MS`) zaman aşımları ile `64 KB` stdout/stderr çıktı sınırı uygulanır.
  - Her çalışma izole geçici klasörde yürütülüp sonrasında temizlenir; eşzamanlılık semaforu ve API istek hız sınırı uygulanır.
- **API Anahtarı Güvenliği**: `EVREN_API_KEY` yalnızca sunucu ortamından okunur ve HTTP sağlık/cevap uç noktalarından dışarı sızdırılmaz.

---

## 7. Doğrulama ve Test Komutları

```bash
# TypeScript tip kontrolü
npm run typecheck

# ESLint kod kalitesi kontrolü
npm run lint

# Üretim istemci derlemesi
npm run build

# 5 sınavdaki 55 soruyu, kapsam sınırlarını, 10 kod çıktısını ve 75/75 C referans testini GCC ile doğrula
npm run verify:exams

# 15 kıyaslama senaryosunu çalıştırıp docs/model-evaluation.md raporunu üret
npm run eval:models

# Birim ve REST API entegrasyon testlerini çalıştır (Vitest)
npm test

# Masaüstü (1440x900) ve mobil (390x844) uçtan uca kabul testlerini çalıştır (Playwright)
npm run test:e2e
```
