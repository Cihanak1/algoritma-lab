# Kaynak Sınav PDF Analizi (`algo çıkmış.pdf`)

Bu rapor, proje kök dizinindeki `algo çıkmış.pdf` dosyasının 4 sayfasının doğrudan yüksek çözünürlüklü görsel incelemesine dayanmaktadır. PDF görüntü taraması içerdiğinden yalnızca metin katmanına güvenilmemiş, tüm sorular, kod blokları, akış şeması düğümleri ve konsol çıktısı ekran görüntüleri sayfa sayfa görsel olarak doğrulanmıştır.

---

## 1. Sınav Kimliği ve Genel Yapı

- **Kurum ve Ders:** F.Ü. Teknoloji Fakültesi, Adli Bilişim Mühendisliği Bölümü — **ABM 101 Algoritma ve Programlama Dersi Vize Sınavı (Cevap Anahtarı)**
- **Öğretim Elemanı:** Erhan AKBAL
- **Sayfa Sayısı:** 4 sayfa (Soru 1–5 ve cevap anahtarları)
- **Toplam Puan:** 100 puan (5 ana soru grubu)
  - **Soru 1-a:** 4 × 2.5 = **10 puan** (Çoktan seçmeli temel C bilgisi)
  - **Soru 1-b:** 2 × 7.5 = **15 puan** (Program ekran çıktısı bulma)
  - **Soru 2:** 2 × 7.5 = **15 puan** (Algoritma yazma + Akış diyagramı çizme)
  - **Soru 3:** **20 puan** (Gerçek hayat senaryosu — döngüsel doğrulama + koşullu sınıflandırma)
  - **Soru 4:** **20 puan** (Tek boyutlu dizi üzerinde eşik değerine göre filtreleme, ikinci diziye aktarma ve ortalama)
  - **Soru 5:** **20 puan** *(İki boyutlu dizi not tablosu — Müfredat kapsamı dışında kaldığı için bu projede kapsam dışı bırakılmıştır)*

---

## 2. Sayfa Bazlı Ayrıntılı Teknik İnceleme

### Sayfa 1 — Soru 1-a (Çoktan Seçmeli) ve Soru 1-b (Ekran Çıktısı)

#### Soru 1-a (4 × 2.5 = 10 Puan)
1. **Kavram Sorusu:** *"Değişkenler ve sabitler üzerinde işlem yapmayı sağlayan öğelere ne denir?"*
   - Şıklar: `a) bellek`, `b) operatör`, `c) dizi`, `d) fonksiyon`, `e) parametre`
   - Doğru yanıt: **`b) operatör`**
   - Ölçülen kazanım: C programlamada temel sözcüksel/kavramsal terminoloji.
2. **Kaçış Karakteri Sorusu:** *"Aşağıdakilerden hangisi imleci satır başına almak için kullanılan karakterdir?"*
   - Şıklar: `a) \r`, `b) \n`, `c) \a`, `d) \t`, `e) \\`
   - Doğru yanıt: **`a) \r`** (Carriage Return — `\n` yeni satıra geçer, `\r` imleci bulunduğu satırın başına alır).
   - Ölçülen kazanım: Kaçış dizileri arasındaki ince fark (çeldirici olarak `\n` ve `\t` kullanılmış).
3. **Kısa Döngü Çıktısı:**
   ```c
   main(){
     int toplam=0;
     for(int i=1; i<5; i+=2)
       toplam += i;
     printf("%d", toplam);
   }
   ```
   - İzleme: `i=1` (`toplam=1`), `i=3` (`toplam=4`), `i=5` (`5<5` yanlış, döngü biter).
   - Doğru yanıt: **`a) 4`**
4. **Format Belirteci:** *"scanf( ) fonksiyonunda double sayılar için aşağıdakilerden hangisi kullanılır?"*
   - Şıklar: `a) %d`, `b) %f`, `c) %ld`, `d) %lf`, `e) %s`
   - Doğru yanıt: **`d) %lf`** (`float` için `%f`, `double` için `%lf` ayrımı).

#### Soru 1-b (2 × 7.5 = 15 Puan)
- **Sol Program:**
  ```c
  int a=5,b=6,c=7;
  b^=7;
  printf("a=%d b=%d c=%d\n",a,b,c);
  --c-=++b;
  printf("a=%d b=%d c=%d\n",a,b,c);
  a>>=2; b&=c--;
  printf("a=%d",a);
  if(a>0)
  if(b<=0)
  a+=b;
  else
  c--;
  printf("a=%d\tb=%d\nc=%d",a,b,c);
  ```
  - **Ölçülen Kazanım:** Bit düzeyinde XOR (`^=`), sağa kaydırma (`>>=`) ve VE (`&=`) bileşik atamaları, önek/sonek artırma-azaltma (`--c`, `++b`, `c--`), süslü parantezsiz iç içe `if-else` (en yakın `if` ile eşleşen *dangling else* kuralı) ve `\n` olmayan `printf` sonrası satır birleşimi (`a=1a=1\tb=0`, `c=3`).
  - **Konsol Çıktısı (300 DPI incelemeyle doğrulandı):**
    ```text
    a=5 b=1 c=7
    a=5 b=2 c=4
    a=1a=1	b=0
    c=3
    ```
  - **Tespit Edilen Standart/Derleyici Kusuru #1:** `--c-=++b;` ifadesi ISO C (C89/C99/C11) standardında **geçersizdir** (`error: lvalue required as left operand of assignment`). C dilinde `--c` ifadesi değiştirilebilir bir sol değer (*lvalue*) değildir. Öğretim elemanı örneği Dev-C++ ortamında `.cpp` (C++) derleyicisiyle çalıştırmıştır (C++'ta önek `--c` referans döndürdüğü için derlenir ve yukarıdaki çıktıyı üretir).
  - **Projeye Yansıma:** Üretilen 5 deneme sınavındaki hiçbir kod çıktısı sorusunda C11 standardına aykırı `lvalue` hatası veya tanımsız davranış (*undefined behavior*) kullanılmamıştır. Tüm kod çıktısı soruları gerçek `gcc -std=c11 -Wall -Wextra` ile derlenip çalıştırılarak doğrulanmıştır.

- **Sağ Program:**
  - **Tespit Edilen Belge Kusuru #2:** Tablo hücresinde yalnızca `int k=5,j;` satırı görünmekte, devamındaki iç içe döngü kodları basım/düzenleme sırasında kesilmiştir; buna karşın sağdaki konsol çıktısında 5 satırlık 1, 3, 5, 7, 9 yıldızlı ortalanmış üçgen piramit yer almaktadır.
  - **Projeye Yansıma:** Öğretim elemanının ikinci 1-b sorusunu *iç içe döngü ile desen/yıldız yazdırma* olarak kurguladığı anlaşılmıştır. 5 deneme sınavımızda 1b-2 soruları eksiksiz ve derlenebilir iç içe döngü/kontrol akışı soruları olarak hazırlanmıştır.

---

### Sayfa 2 — Soru 2 (Algoritma ve Akış Diyagramı) ve Soru 3 (Kargo Otomasyonu)

#### Soru 2 (2 × 7.5 = 15 Puan)
- **Soru Metni:** *"Dışarıdan girilen bir sayının kaç basamaklı olduğunu ve basamaklarındaki sayıları bulup ekrana yazdıran algoritmayı yazıp, akış diyagramını çiziniz."*
- **Cevap Anahtarı Yapısı:**
  - **Algoritma (12 Adım):** Başla -> Sayıyı gir -> `basamak` ve `sayac` tanımla -> Negatif kontrolü -> `basamak = sayi % 10` -> `sayi = sayi / 10` -> `sayac = sayac + 1` -> Basamak değerini yazdır -> Koşul sağlanıyorsa döngüye dön -> Değilse `sayac` yazdır -> Bitir.
  - **Akış Diyagramı:** Başla (oval) -> `sayı` girişi (paralelkenar) -> `Basamak, sayaç=0; sayı=|sayı|` (işlem dikdörtgeni) -> `sayı>0` karar baklavası (`E` kolu: mod/bölme/sayaç işlemi -> `basamak` çıktısı -> döngü geri oku; `H` kolu: `sayaç` çıktısı -> Bitir ovali).
  - **Tespit Edilen Kusur #3:** Metin algoritmasının 4. adımında *"Eğer sayı>0 ise (Negatif sayılar için mutlak değeri alınır)"* yazım hatası bulunmaktadır (mantıken `sayı < 0` olmalıdır). Ayrıca `0` girişi için metin algoritması (`do-while` benzeri son kontrol) 1 basamak üretirken, akış diyagramı (`sayı > 0` ön kontrol) `0` basamak üretmektedir.
  - **Projeye Yansıma:** Sınavlarımızdaki Soru 2 problemlerinde sıfır ve sınır değer davranışları netleştirilmiş, öğrencilere hem adım adım algoritma metin alanı hem de Başla/Bitir, Giriş/Çıkış, İşlem, Karar (`E`/`H`) ve yönlü oklarla graf topolojisi doğrulanan etkileşimli akış diyagramı editörü sunulmuştur.

#### Soru 3 (20 Puan — Kargo Otomasyonu)
- **Senaryo Kurgusu:**
  1. **Kimlik Doğrulama Döngüsü (`do-while`):** Sabit kullanıcı adı (`2323`) ve şifre (`3434`) tamsayı olarak okunur. İkisinden biri bile yanlışsa (`kuladi != 2323 || sifre != 3434`) sistem tekrar giriş ister.
  2. **Hesaplama:** Doğru girişten sonra `en`, `boy`, `yukseklik` okunur ve `desi = en * boy * yukseklik` hesaplanır.
  3. **Kademeli Sınıflandırma (`if / else if / else`):** `0-10`, `11-30`, `31-50`, `>50` aralıklarına göre 1–4 nolu depolama alanı yazdırılır.
- **Öğretim Elemanının Soru Üslubu:** Açık gerçek hayat senaryosu, kullanıcı adı/şifre doğrulamasını `Not:` bölümünde net tamsayı sabitleriyle verme, ardından aritmetik hesap ve kademeli `if-else if-else` karar yapısı isteme.

---

### Sayfa 3 — Soru 4 (Döngü ve Tek Boyutlu Dizi Uygulaması)

- **Soru Metni:** *"Bir deneyden elde edilen 100 adet ölçüm sonucu klavyeden girilecektir. Kullanıcının sonrasında dışarıdan girdiği bir sınır değerden büyük olan ölçüm değerlerine ihtiyacı vardır. Bu değerleri bularak, bu değerleri ve bu değerlerin ortalamasını ekrana yazdıran programı C dilinde yazınız. (20 Puan). Not: İşlemler dizi kullanılarak yapılacaktır. Sınır değerden büyük ölçüm değerleri ikinci bir dizi içerisinde saklanmalıdır."*
- **Tespit Edilen Kritik Mantık ve Güvenlik Kusurları #4:**
  1. **Operatör Hatası:** Soru metni *"sınır değerden büyük olan"* ve çıktı başlığı `"Sınırdan büyük değerler"` demesine rağmen, cevap anahtarı kodunda `if(a[i] < sinir)` (küçüktür!) yazılmıştır.
  2. **Boyut Tutarsızlığı:** Soru metni `100` adet ölçüm istemesine karşın cevap anahtarı `a[10], b[10]` ve `i < 10` kullanmıştır.
  3. **Sıfıra Bölme (`0/0 = NaN`) Riski:** Sınırdan büyük hiçbir eleman yoksa `j == 0` kalır ve `ort = toplam / j;` satırı tanımsız `NaN` üretir.
  4. **C89 İmzası:** `main()` dönüş tipi belirtilmemiş ve `return 0;` yazılmamıştır.
- **Projeye Yansıma:** 5 deneme sınavındaki tüm Soru 4 problemlerinde dizi boyutu ile döngü sınırı birebir tutarlıdır (8 veya 10 eleman — sınav süresinde test edilebilir makul veri miktarı), karşılaştırma operatörü soru metniyle birebir uyumludur ve `sayac == 0` sınır durumu için sıfıra bölme koruması tüm test senaryolarında özellikle sınanmaktadır.

---

### Sayfa 4 — Soru 5 (İki Boyutlu Dizi Not Tablosu — KAPSAM DIŞI)

- **Soru Metni:** 5 öğrencinin `Numara`, `Vize`, `Final`, `Ortalama` sütunlarından oluşan `notlar[5][4]` tablosunda `Ort = Vize * 0.4 + Final * 0.6` hesaplanıp sınıf ortalamasının yazdırılması.
- **Kapsam Sınırı Tespiti:** Bu soru açıkça *"İşlemler iki boyutlu dizi ve döngüler kullanılarak yapılacaktır"* şartını koymakta ve `int notlar[5][4]` kullanmaktadır. Proje müfredat sınırı **tek boyutlu diziler dahil, tek boyutlu dizilere kadar** olduğundan Soru 5 **kapsam dışı (OUT OF SCOPE)** olarak işaretlenmiştir.
- **Uyarlama:** 5 deneme sınavımızda Soru 5'in ölçtüğü *bütünleşik tablo/kayıt verisi işleme + ağırlıklı hesap + genel ortalama ve özet istatistik* kazanımı korunmuş, ancak veri yapısı **paralel tek boyutlu diziler** (`int vize[5], final[5]` vb.) kullanılarak tamamen kapsam içinde kalacak şekilde yeniden tasarlanmıştır.

---

## 3. Öğretim Elemanının Ölçme Mantığı ve Dil Yapısı Özeti

1. **Akademik Seviye:** Giriş düzeyi (1. sınıf / Güz-Bahar) Mühendislik Algoritma ve Programlama dersi vizesi; sentaks ezberinden çok döngü izleme, operatör yan etkileri, gerçekçi otomasyon mantığı kurma ve 1B dizi filtreleme becerilerini ölçer.
2. **Anlatım Dili:** Sade, doğrudan, emir/görev cümleleriyle (`"...programı yazınız"`, `"Not: ..."`) sınırları ve formülleri açıkça belirten üslup.
3. **Kod Karmaşıklığı:** 15–35 satır arası, `#include <stdio.h>` dışında harici kütüphane gerektirmeyen, anlaşılır `printf`/`scanf` akışına sahip tek `main()` fonksiyonlu programlar.
4. **Hata Düzeltme İlkesi:** Kaynak PDF'deki 4 somut kusur (`--c -= ++b`, kesik kod hücresi, `sayı > 0` mutlak değer yazım hatası, `a[i] < sinir` ve sıfıra bölme, 2B dizi kapsam dışılığı) yeni üretilen hiçbir sınava taşınmamış, tüm sorular ve referans çözümler gerçek `gcc` derleyicisiyle doğrulanmıştır.
