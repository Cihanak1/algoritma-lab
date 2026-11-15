# Müfredat Kapsamı ve Doğrulama Raporu

Bu belge, **Algoritma Lab — C Programlama Vize Simülatörü** kapsamındaki 5 deneme sınavının (toplam 55 soru birimi) konu sınırlarını ve kaynak `algo çıkmış.pdf` ile kapsam uyumluluğunu tanımlar.

---

## 1. Kesin Müfredat Sınırı

Sınav kapsamı, C programlama dilinde **tek boyutlu diziler dahil, tek boyutlu dizilere kadar** olan konulardır.

### Kapsam İçi Konular (Dahil)
1. Algoritma kavramı ve adım adım algoritma yazma
2. Akış diyagramı sembolleri (Başla/Bitir, Giriş/Çıkış, İşlem, Karar, Yönlü Bağlantı)
3. C programının temel yapısı (`#include <stdio.h>`, `int main(void)`, `return 0;`)
4. Değişkenler, temel veri türleri (`int`, `float`, `double`, `char`) ve sabitler (`#define`, `const`)
5. Standart Girdi/Çıktı (`printf`, `scanf`), format belirteçleri (`%d`, `%f`, `%lf`, `%c`, `%u`) ve kaçış karakterleri (`\n`, `\t`, `\r`, `\\`, `\a`)
6. Aritmetik, ilişkisel, mantıksal (`&&`, `||`, `!`), atama (`=`, `+=`, `*=`, vb.), bit düzeyinde temel (`&`, `|`, `^`, `<<`, `>>`) ve artırma/azaltma (`++`, `--`) operatörleri, operatör öncelikleri, kısa devre değerlendirmesi
7. Tür dönüşümleri (açık/kapalı casting) ve tamsayı bölmesi
8. Koşullu dallanma: `if`, `else if`, `else`, `switch-case`
9. Döngüler: `for`, `while`, `do-while`, `break`, `continue`, iç içe döngüler
10. Sayısal ve basamak algoritmaları (basamak sayısı, rakam toplamı, ters çevirme, asal kontrolü, sentinel kontrollü döngüler)
11. Sayaç, toplam, ortalama, maksimum ve minimum hesaplamaları
12. **Tek boyutlu diziler:** Tanımlama, ilk değer atama, indisli erişim, koşullu filtreleme, ikinci tek boyutlu diziye kopyalama, eşik kontrolü, paralel tek boyutlu dizilerle kayıt işleme *(sıralama algoritmaları gerektirmez)*

### Kesin Kapsam Dışı Konular (Yasaklı)
- İki boyutlu ve çok boyutlu diziler (`arr[r][c]`)
- İşaretçiler (Pointers — `*ptr`, pointer aritmetiği; yalnızca `scanf("%d", &degisken)` adres operatörü kapsam içidir)
- Dinamik bellek yönetimi (`malloc`, `calloc`, `realloc`, `free`)
- Yapılar ve birlikler (`struct`, `union`, `typedef struct`)
- Dosya işlemleri (`FILE *`, `fopen`, `fclose`, `fprintf`, `fscanf`)
- Bağlı liste, yığın, kuyruk (linked list, stack, queue) ve ileri veri yapıları
- İleri fonksiyon tasarımı ve özyineleme (recursion)
- Nesne yönelimli programlama ve C++ özellikleri (`cin`, `cout`, `iostream`, referans `&x` lvalue döndüren `--c -= ++b` gibi C++ yapıları)

---

## 2. Kaynak PDF ile Çelişen Başlıkların Raporu

| Kaynak PDF Bölümü | Tespit Edilen Kapsam / Standart İhlali | Alınan Aksiyon |
|---|---|---|
| **Soru 5 (Sayfa 4)** | `int notlar[5][4]` iki boyutlu dizi tanımlaması ve `notlar[i][j]` iç içe matris erişimi kullanmaktadır. | **KAPSAM DIŞI** olarak etiketlendi. Yeni sınavlara 2B dizi sorusu dahil edilmedi. Bunun yerine paralel tek boyutlu diziler (`vize[5]`, `final[5]`, `ort[5]` gibi) ile aynı ölçme hedefini koruyan Soru 5 senaryoları tasarlandı. |
| **Soru 1-b Sol (Sayfa 1)** | `--c -= ++b;` ifadesi C11/C99/C89 standardında derlenemeyen bir **C++ uzantısıdır** (C'de önek `--` lvalue döndürmez). | Yeni sınavlarda tüm kod çıktısı soruları `gcc -std=c11 -Wall -Wextra` ile derlenip doğrulanmıştır; C++'a özgü ifadeler ve C tanımsız davranışları (UB) yasaklanmıştır. |

---

## 3. Beş Deneme Sınavı Kapsam Doğrulama Matrisi

Aşağıdaki tablo tüm sınavların Soru 1–5 dağılımının kapsam içi olduğunu ve programatik tarama (`scripts/verify-exams.ts`) ile doğrulandığını gösterir:

| Sınav | 1a (Temel C — 10p) | 1b (Kod Çıktısı — 15p) | S2 (Algoritma & Akış — 15p) | S3 (Senaryo C — 20p) | S4 (1B Dizi Filtre — 20p) | S5 (Bütünleşik 1B Dizi — 20p) | Kapsam Dışı |
|---|---|---|---|---|---|---|---|
| **Deneme 1** | Operatör, `\r`/`\t`, `for`, `%f`/`%lf`, `/` ve `%` | Bileşik atama + `if-else`; İç içe `for` üçgen | Çift basamak sayısı & rakam toplamı | Soğuk hava deposu giriş (`do-while`) + hacim sınıflandırma | `float olcum[8]` eşik üstünü `yuksek[8]`'e aktarma | 5 öğrenci `vize[5]`, `final[5]`, `ort[5]` (1B) | Yok |
| **Deneme 2** | Tanımlayıcı, ASCII `%c`, `while`, öncelik, `switch` | Bit düzeyinde `\|`, `&`, `^`, `<<`; `continue`/`break` | Sayının tersi ve palindrom kontrolü | Otopark operatör doğrulama + araç tipi/saat ücreti | `int agirlik[10]` aralık dışı kusurlu parçaları `kusurlu[10]`'a ayırma | 7 gün `satis[7]` toplam, maks gün ve ort. üstü | Yok |
| **Deneme 3** | `do-while`, tür dönüşümü, De Morgan, `const`, indis | `while` karmaşık koşul izleme; azalan iç içe döngü | Asal sayı ve tam bölen sayısı | Elektrik abone giriş + 3 kademeli kWh faturası | `float veri[8]` pozitif ve referans üstü filtreleme | 6 ürün `stok[6]` ve `satilan[6]` kritik stok raporu | Yok |
| **Deneme 4** | `=` vs `==`, `printf` dönüşü, `for;`, negatif `%`, `{2,4}` | Bileşik atama + `\t`/`\n` + *dangling else*; 1B döngü köşegeni | En büyük rakam ve basamak sayısı | Banka ATM doğrulama + limit/komisyon kontrolü | `float pm[10]` `>= esik` filtreleme (`tehlikeli[10]`) | 5 işçi `hedef[5]`, `uretim[5]`, `verim[5]` (%) | Yok |
| **Deneme 5** | Kısa devre `\|\|`, bit maske, iç içe sayım, `scanf`, `a[a[1]]` | Kısa devre + `^=`/`>>=` + `if-else`; basamak + döngü | `-1` girilene dek 3'e bölünenler toplam/ort. | E-Ticaret bayi giriş + kademeli iskonto & kargo | `float siddet[10]` `> kritikSinir` filtre + ortalama + maks | 6 öğrenci `gano[6]`, `gelir[6]`, `puan[6]` burs barajı | Yok |
