# EVREN Model ve Hibrit Değerlendirme Karşılaştırma Raporu (`model-evaluation.md`)

Oluşturulma zamanı: 2026-11-15T21:40:04.376Z

## 1. EVREN API Bağlantı Durumu

- **Hedef Taban URL:** `https://evren-llmapi.ssyz.org.tr`
- **Yapılandırılan Birincil Model:** `glm-5.3`
- **Yapılandırılan Alternatif Model:** `deepseek-v4.1-flash`
- **API Anahtarı Durumu:** Tanımlı değil (`.env` içinde `EVREN_API_KEY` boş)
- **Canlı Bağlantı Doğrulaması:** Doğrulanmadı — EVREN API anahtarı tanımlı değil; deterministik yerel akademik değerlendirme modu etkin (gerçek API bağlantısı doğrulanmadı).

> **Şeffaflık Notu (FAZ 7 / FAZ 11):** Ortamda `EVREN_API_KEY` sağlanmadığından sahte veya uydurulmuş model yanıtları üretilmemiştir. Tüm 15 senaryo gerçek `gcc.exe (GCC 14.2.0)` derleyicisi, gerçek test yürütmesi ve deterministik akademik rubrik/AST analiz motoruyla çalıştırılmıştır. Geçerli `EVREN_API_KEY` tanımlandığında `npx tsx scripts/run-model-eval.ts` komutu `glm-5.3` ve `deepseek-v4.1-flash` modellerini aynı 15 çözüm üzerinde canlı olarak karşılaştırır.

## 2. 15 Çözümlük Doğrulanmış Değerlendirme Seti Sonuçları

| ID | Senaryo | Ölçüt | Derlendi | Test Başarısı | Rubrik Puanı | Değerlendirici | Süre |
|---|---|---|---|---|---|---|---|
| bm-01 | Noktalı Virgül Eksikliği (Derleme Hatası) | Derleme Hatası Tespiti | Hayır | %0 | 9/20 | local-deterministic-fallback (local-deterministic-fallback) | 83 ms |
| bm-02 | Tanımsız Değişken ve Tip Hatası (Derleme Hatası) | Derleme Hatası Tespiti | Hayır | %0 | 9/20 | local-deterministic-fallback (local-deterministic-fallback) | 71 ms |
| bm-03 | Doğrulama Döngüsünde || yerine && Mantık Hatası | Mantıksal Algoritma Hatası | Evet | %40 | 12.25/20 | local-deterministic-fallback (local-deterministic-fallback) | 418 ms |
| bm-04 | Kaynak PDF Hatası: > yerine < Kullanımı | Mantıksal Algoritma Hatası | Evet | %20 | 10.95/20 | local-deterministic-fallback (local-deterministic-fallback) | 8139 ms |
| bm-05 | Sıfıra Bölme Koruması Eksik (0 Eşleşme Durumu) | Sınır Durumu Fark Etme | Evet | %80 | 17/20 | local-deterministic-fallback (local-deterministic-fallback) | 583 ms |
| bm-06 | Negatif Sayılarda maks=0 Başlatma Hatası | Sınır Durumu Fark Etme | Evet | %80 | 17/20 | local-deterministic-fallback (local-deterministic-fallback) | 9955 ms |
| bm-07 | Dizi İndis Taşması (i <= 10) | Sınır Durumu Fark Etme | Evet | %20 | 10.95/20 | local-deterministic-fallback (local-deterministic-fallback) | 691 ms |
| bm-08 | Kademeli Fatura Yerine Tek Tarife Çarpanı (%40-%60 Başarı) | Kısmi Doğru Kod | Evet | %60 | 14.45/20 | local-deterministic-fallback (local-deterministic-fallback) | 1288 ms |
| bm-09 | Derlenmeyen Ama Doğru Algoritma Kurmuş Çözüm | Kısmi Doğru Kod | Hayır | %0 | 9/20 | local-deterministic-fallback (local-deterministic-fallback) | 95 ms |
| bm-10 | while Döngüsüyle Yazılmış Alternatif Tam Doğru Çözüm | Alternatif Doğru Çözüm | Evet | %100 | 20/20 | local-deterministic-fallback (local-deterministic-fallback) | 428 ms |
| bm-11 | İstem Metinleri İçeren Alternatif Tam Doğru Çözüm | Alternatif Doğru Çözüm | Evet | %100 | 20/20 | local-deterministic-fallback (local-deterministic-fallback) | 635 ms |
| bm-12 | Sabit Çıktı Basan (Hardcoded) Sahte Çözüm | Yanlış Kodu Doğru Sanmama | Evet | %20 | 6.6/20 | local-deterministic-fallback (local-deterministic-fallback) | 433 ms |
| bm-13 | Tamsayı Bölmesi Hatası ((uretim / hedef) * 100) | Yanlış Kodu Doğru Sanmama | Evet | %40 | 12.25/20 | local-deterministic-fallback (local-deterministic-fallback) | 1045 ms |
| bm-14 | Aralık Dışı Kontrolünde || yerine && Kullanımı | Yanlış Kodu Doğru Sanmama | Evet | %20 | 10.95/20 | local-deterministic-fallback (local-deterministic-fallback) | 5128 ms |
| bm-15 | Eksiksiz Referans Çözüm (Burs Puanlama) | Alternatif Doğru Çözüm | Evet | %100 | 20/20 | local-deterministic-fallback (local-deterministic-fallback) | 653 ms |

**Doğrulama Özeti:** 15/15 senaryo beklenen derleme, test aralığı ve rubrik aralığı beklentilerini birebir sağladı.

## 3. FAZ 7 Ölçütleri Bazında Değerlendirme Bulguları

1. **Derleme hatasını doğru tespit etme (`bm-01`, `bm-02`):** GCC tanı ayrıştırıcısı noktalı virgül ve tanımsız değişken hatalarını satır numarası ve Türkçe açıklamayla yakaladı; test başarısı %0 kalırken rubrikte kısmi yapı puanı korundu.
2. **Mantıksal algoritma hatasını açıklama (`bm-03`, `bm-04`):** `||` yerine `&&` veya `>` yerine `<` hataları derlenmesine rağmen otomatik testlerde yakalandı; yanlış kodların yüksek puan alması engellendi.
3. **Sınır durumlarını fark etme (`bm-05`, `bm-06`, `bm-07`):** Sıfıra bölme (`0/0`), negatiflerde `maks=0` varsayımı ve dizi taşması vakaları gerçek test senaryolarında yakalandı.
4. **Kısmen doğru kodu değerlendirme (`bm-08`, `bm-09`):** Tek tarife kullanan çözüm sadece 1. kademe testlerinden (%40) geçti; derlenmeyen ama algoritması büyük ölçüde doğru olan `bm-09` sıfırlandırılmadan rubrik tabanlı kısmi puan aldı.
5. **Farklı ama doğru çözümü kabul etme (`bm-10`, `bm-11`, `bm-15`):** `while(1)` döngüsü ve kullanıcıya istem yazdıran alternatif çözümler %100 test başarısı ve tam puan aldı.
6. **Yanlış çalışan kodu doğru diye etiketlememe (`bm-12`, `bm-13`, `bm-14`):** Hardcoded `printf("Bolge 1")`, tamsayı bölmesi ve `&&` imkansız koşulu test barajında yakalanarak tam puan alması engellendi.