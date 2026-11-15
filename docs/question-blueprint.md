# Soru Tasarım Planı ve Puanlama Mimarisi (`question-blueprint.md`)

Bu belge, kaynak vize sınavının (`algo çıkmış.pdf`) ölçme yapısını temel alarak oluşturulan 5 özgün deneme sınavının puan dağılımını, kazanım eşleşmelerini ve zorluk ilerlemesini tanımlar.

---

## 1. Kaynak Sınav ile Deneme Sınavlarının Karşılaştırmalı Yapısı

| Bölüm | Kaynak PDF Yapısı | Algoritma Lab Yapısı | Puan | Değerlendirme Yöntemi |
|---|---|---|---|---|
| **Soru 1-a** | 4 adet çoktan seçmeli (4 × 2.5 = 10p) | 5 adet çoktan seçmeli (5 × 2 = 10p) | **10** | Deterministik şık + kavram yanılgısı geri bildirimi |
| **Soru 1-b** | 2 adet kod çıktısı (2 × 7.5 = 15p) | 2 adet C11-doğrulanmış kod çıktısı (2 × 7.5 = 15p) | **15** | Satır/boşluk toleranslı deterministik çıktı karşılaştırması |
| **Soru 2** | 1 adet algoritma + akış diyagramı (2 × 7.5 = 15p) | Adım adım algoritma (7.5p) + Etkileşimli akış diyagramı (7.5p) | **15** | Yapısal graf denetimi + EVREN / rubrik analizi |
| **Soru 3** | 1 adet senaryo C programı (Kargo — 20p) | Gerçek hayat senaryosu (doğrulama döngüsü + hesap + kademeli karar) | **20** | GCC derleme + çoklu test senaryosu + rubrik + EVREN |
| **Soru 4** | 1 adet 1B dizi filtreleme & ortalama (20p) | Tek boyutlu dizi filtreleme + ikinci diziye aktarma + sayaç/ortalama | **20** | GCC derleme + çoklu test senaryosu (sıfır eşleşme dahil) + rubrik + EVREN |
| **Soru 5** | 1 adet 2B dizi tablo (20p — *Kapsam Dışı*) | Bütünleşik C programlama (paralel 1B diziler + döngü + koşul analizi) | **20** | GCC derleme + çoklu test senaryosu + rubrik + EVREN |
| **TOPLAM** | **100 Puan** | **100 Puan (11 Soru Birimi)** | **100** | Tamamı programatik doğrulanmış hibrit motor |

### Uyarlama Gerekçeleri
1. **Soru 1-a'nın 4×2.5 yerine 5×2 yapılması:** Konu dağılımında operatörler, kaçış karakterleri, döngü izleme, format belirteçleri ve tür dönüşümü/tamsayı bölmesi başlıklarının her birinin tek sınavda eşit olarak temsil edilebilmesi için 5 soruluk 2'şer puanlık yapı tercih edilmiştir; Soru 1 toplamı yine **25 puan** olarak korunmuştur.
2. **Soru 5'in 2B diziden paralel 1B dizilere uyarlanması:** Müfredat sınırı gereği `notlar[5][4]` yerine paralel tek boyutlu diziler kullanılmış, böylece vize-final ağırlıklı hesaplama, genel ortalama ve eşik kontrolü kazanımları kapsam dışına çıkmadan korunmuştur.

---

## 2. Beş Deneme Sınavının Zorluk ve Özgünlük Profili

| Sınav ID | Başlık | Zorluk Profili | Temel Odak ve Ayırt Edici Özellik |
|---|---|---|---|
| `exam-1` | **Deneme 1 — Temel Vize Standardı** | Orta (Orijinal Sınav Ayarı) | Kaynak sınavdaki soru sırasını ve kazanım dengesini en yakından izleyen başlangıç provası. Soğuk hava deposu, sıcaklık sensörü ve 1B vize-final analizi. |
| `exam-2` | **Deneme 2 — Örüntü ve Akış Çeşitliliği** | Orta (Farklı Örüntüler) | `switch-case` fall-through, bit düzeyinde XOR, `continue`/`break`, palindrom akış şeması, otopark tarifesi ve aralık dışı kusurlu parça ayıklama. |
| `exam-3` | **Deneme 3 — Muhakeme ve Sınır Durumları** | Orta-Üst (Muhakeme Odaklı) | `(float)(a/b)` tuzağı, De Morgan, asal sayı akış şeması, kademeli elektrik faturası, pozitif sapma filtresi ve stok düşümü. |
| `exam-4` | **Deneme 4 — Çeldirici ve Dikkat Sınavı** | İleri-Orta (Güçlü Çeldiricili) | `if(x=0)`, `for(...);`, `printf` dönüş değeri, *dangling else* + `\t`/`\n`, 1B döngü köşegen deseni, ATM limit/komisyon, işçi verimlilik yüzdesi. |
| `exam-5` | **Deneme 5 — Final Vize Provası** | Zor (Final Prova) | Kısa devre yan etkisi, `a[a[1]]` zincir erişim, sentinel (`-1`) döngüsü, e-ticaret iskonto + kargo, sismik maks + ortalama, burs puanlama formülü. |

---

## 3. Standart Rubrik Kalıbı (20 Puanlık C Kodlama Soruları)

Her 20 puanlık C kodlama sorusu aşağıdaki 5 ölçüte bölünmüş açıklanabilir rubrik taşır:
1. **Problemin Temel Mantığı (4 puan):** İstenen giriş-hesaplama-çıktı akışını doğru kurma.
2. **Uygun Veri Yapısı ve Değişkenler (3 puan):** Doğru tür (`int`/`float`) ve istenen tek boyutlu dizileri tanımlama.
3. **Koşul ve Döngü Mantığı (5 puan):** `do-while`/`for`/`while` ve `if-else if-else` koşullarını doğru kurma.
4. **Test Senaryolarında Doğruluk (6 puan):** Gerçek GCC çalıştırmasında normal, sınır, negatif/sıfır ve boş eşleşme durumlarını geçme (`passed / total * 6`).
5. **İstenen Çıktı Biçimi (2 puan):** Beklenen etiketler ve ondalık hassasiyet (`%.2f` vb.) ile çıktı üretme.
