import type { ExamDefinition } from '../../shared/types.js';
import {
  buildAlgorithmFlowchartRubric,
  buildCodeOutputRubric,
  buildCodingRubric,
  buildMcqRubric,
} from './rubricTemplates.js';

export const exam5: ExamDefinition = {
  id: 'exam-5',
  code: 'ABM-101 / DENEME-05',
  title: 'Deneme 5 — Final Vize Provası',
  subtitle: 'Kısa devre yan etkileri, sentinel döngü akışı, sismik maks analizi ve burs puanlama',
  difficulty: 'Zor (Final Prova)',
  defaultDurationMinutes: 60,
  totalPoints: 100,
  description:
    'Vize öncesi son prova: kısa devre değerlendirme, dizi içi dolaylı indeksleme, -1 sentinel akış diyagramı, e-ticaret kademeli iskonto ve maksimum+ortalama analizi içeren en zorlayıcı deneme.',
  pdfAlignmentNotes:
    'Kaynak sınavın tüm kazanımlarını daha yüksek mantıksal yorum derinliğiyle test eder; kapsam dışı konu içermez.',
  questions: [
    {
      id: 'exam-5-q1a-1',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1a-1',
      type: 'multiple_choice',
      topic: 'Kısa Devre Değerlendirmesi',
      difficulty: 'Orta-Üst',
      points: 2,
      title: 'Soru 1a-1 — Kısa Devre ve Yan Etki',
      prompt: 'Mantıksal kısa devre değerlendirmesi ve önek artırma içeren aşağıdaki C program parçasının çıktısı nedir?',
      givenCode: `int a = 0, b = 3, c = 5;
int r = (a != 0 && ++b > 2) || (++c > 5);
printf("%d %d %d", r, b, c);`,
      options: [
        { id: 'a', text: '1 4 6' },
        { id: 'b', text: '1 3 6' },
        { id: 'c', text: '0 3 5' },
        { id: 'd', text: '1 3 5' },
        { id: 'e', text: '0 4 6' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: '`a != 0` yanlış olduğu için `&&` operatörünün sağındaki `++b` hiç çalıştırılmaz (`b` 3 kalır).',
        c: 'İlk `&&` grubu 0 döndürdüğünde `||` sağ tarafını (`++c > 5`, yani `6 > 5`) çalıştırır ve sonuç 1 olur.',
        d: '`++c` çalıştırıldığı için `c` değeri 6 olur.',
        e: 'Bir tarafta kısa devre atlanır, diğer tarafta `++c > 5` doğru olduğu için `r = 1` olur.',
      },
      referenceSolution: 'b) 1 3 6',
      detailedExplanation:
        'Parantez içinde `a != 0` (`0 != 0`) yanlıştır, dolayısıyla `&&` kısa devre yapar ve `++b` çalışmaz (`b=3`). `0 || (++c > 5)` ifadesinde ise sol taraf yanlış olduğundan sağ taraf çalışır (`c=6`, `6 > 5` -> `r=1`).',
      pdfCompetencyMatch: 'Müfredat kapsamı: Mantıksal operatörlerde kısa devre',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`&&` solunda 0 varsa sağını, `||` solunda 1 varsa sağını çalıştırmaz.'],
      rubric: buildMcqRubric('exam-5-q1a-1'),
    },
    {
      id: 'exam-5-q1a-2',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1a-2',
      type: 'multiple_choice',
      topic: 'Bit Kaydırma ve Maskeleme',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-2 — Bit Kaydırma ve VE Maskesi',
      prompt: '`int v = (13 >> 1) & 5;` işlemi sonucunda `v` değişkeninin değeri kaçtır?',
      options: [
        { id: 'a', text: '6' },
        { id: 'b', text: '5' },
        { id: 'c', text: '4' },
        { id: 'd', text: '7' },
        { id: 'e', text: '1' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: '`13 >> 1 = 6` bulunur; ardından `6 & 5` (`0110 & 0101 = 0100 = 4`) işlemi yapılmalıdır.',
        b: '`6 & 5` bit düzeyinde VE işlemidir, minimum alma veya mod değildir.',
        d: '7 sonucu `6 | 5` (VEYA) işleminden çıkar.',
        e: 'En sağdaki bitler `0` ve `1` olduğundan `0 & 1 = 0` olur.',
      },
      referenceSolution: 'c) 4',
      detailedExplanation:
        '13 ikili sistemde `1101` dir. 1 bit sağa kaydırınca `0110` (`6`) olur. `0110 & 0101 = 0100` (`4`).',
      pdfCompetencyMatch: 'Müfredat kapsamı: Bit düzeyinde operatörler',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['13 = 1101(2), 5 = 0101(2). Önce 1 bit sağa kaydırın, sonra bit bit VE uygulayın.'],
      rubric: buildMcqRubric('exam-5-q1a-2'),
    },
    {
      id: 'exam-5-q1a-3',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1a-3',
      type: 'multiple_choice',
      topic: 'İç İçe Döngü Sayımı',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-3 — Üçgensel Döngü İterasyon Sayısı',
      prompt: 'Aşağıdaki kod parçasında `sayac` değişkeninin son değeri kaç olur?',
      givenCode: `int sayac = 0;
for (int i = 1; i <= 5; i++) {
    for (int j = i; j <= 5; j++) {
        sayac++;
    }
}`,
      options: [
        { id: 'a', text: '25' },
        { id: 'b', text: '10' },
        { id: 'c', text: '15' },
        { id: 'd', text: '20' },
        { id: 'e', text: '5' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: 'İç döngü `j = 1` değil `j = i` ile başlamaktadır; bu yüzden 5×5=25 kez değil üçgen kadar çalışır.',
        b: 'Bir satırı eksik saymışsınız (1+2+3+4=10); `i=1` için 5 kez çalışır.',
        d: 'Her `i` için `5 - i + 1` adım hesaplanır: 5+4+3+2+1=15.',
        e: 'Sadece dış döngüyü saymışsınız.',
      },
      referenceSolution: 'c) 15',
      detailedExplanation:
        '`i=1` iken iç döngü 5 kez, `i=2` iken 4 kez, `i=3` iken 3 kez, `i=4` iken 2 kez, `i=5` iken 1 kez çalışır. Toplam `5 + 4 + 3 + 2 + 1 = 15`.',
      pdfCompetencyMatch: 'Müfredat kapsamı: İç içe döngü analizi',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`i` arttıkça iç döngünün tekrar sayısı 5, 4, 3, 2, 1 olarak azalır.'],
      rubric: buildMcqRubric('exam-5-q1a-3'),
    },
    {
      id: 'exam-5-q1a-4',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1a-4',
      type: 'multiple_choice',
      topic: 'Tek Boyutlu Dizi İndeksleme',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-4 — Dizi Elemanı ile İndeksleme',
      prompt: '`int a[5] = {3, 0, 4, 1, 2};` dizisi için `printf("%d", a[a[a[1]]]);` ekrana ne yazar?',
      options: [
        { id: 'a', text: '0' },
        { id: 'b', text: '1' },
        { id: 'c', text: '2' },
        { id: 'd', text: '3' },
        { id: 'e', text: '4' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'En içten başlayın: `a[1] = 0`, ardından `a[0] = 3`, en dışta `a[3] = 1` olur.',
        c: 'İndeksleri 1-tabanlı okumuşsunuz; C dizileri 0\'dan başlar.',
        d: 'Sadece iki kat (`a[a[1]] = a[0] = 3`) inmişsiniz, bir kat daha var.',
        e: '`a[2]` değerini değil `a[3]` değerini okumalısınız.',
      },
      referenceSolution: 'b) 1',
      detailedExplanation:
        'İçten dışa değerlendirilir: `a[1] = 0` -> `a[0] = 3` -> `a[3] = 1`.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tek boyutlu dizi elemanlarına erişim',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['En içteki parantezden (`a[1]`) başlayarak dışa doğru adım adım yerine koyun.'],
      rubric: buildMcqRubric('exam-5-q1a-4'),
    },
    {
      id: 'exam-5-q1a-5',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1a-5',
      type: 'multiple_choice',
      topic: 'Kaçış Karakteri ve Satır Başı',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-5 — \\r (Carriage Return) Davranışı',
      prompt: '`printf("ALGORITMA\\rC11");` ifadesinin tek satırlık standart terminal çıktısı nasıl görünür?',
      options: [
        { id: 'a', text: 'ALGORITMAC11' },
        { id: 'b', text: 'C11ORITMA' },
        { id: 'c', text: 'ALGORITMA ve alt satırda C11' },
        { id: 'd', text: 'C11' },
        { id: 'e', text: 'ALGO\\rC11' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: '`\\r` imleci satır sonunda tutmaz, satırın en başına geri taşır.',
        c: 'Alt satıra geçiren `\\n` karakteridir; `\\r` aynı satırın başına alır ve üzerine yazar.',
        d: '`\\r` satırı silmez, yalnızca ilk 3 karakterin (`ALG`) üzerine `C11` yazar; geri kalan `ORITMA` kalır.',
        e: '`\\r` kaçış dizisi olduğundan harf olarak yazdırılmaz.',
      },
      referenceSolution: 'b) C11ORITMA',
      detailedExplanation:
        '`\\r` imleci bulunduğu satırın 0. sütununa taşır. Ardından gelen `C11` ilk üç karakter olan `ALG` üzerine yazılır ve sonuç `C11ORITMA` olur.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-a.2 (\\r kavramının uygulamalı pekiştirilmesi)',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`\\r` satır başına döndürür, ardından yazılan 3 karakter eski ilk 3 karakterin üzerine biner.'],
      rubric: buildMcqRubric('exam-5-q1a-5'),
    },
    {
      id: 'exam-5-q1b-1',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1b-1',
      type: 'code_output',
      topic: 'Kısa Devre, Bit İşlemleri ve Koşullar',
      difficulty: 'Zor',
      points: 7.5,
      title: 'Soru 1b-1 — İleri Operatör ve Koşul İzleme',
      prompt: 'Aşağıdaki C programının üreteceği ekran çıktısını eksiksiz yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int a = 12, b = 9, c = 4;
    a ^= c;
    b >>= 1;
    printf("%d %d %d\\n", a, b, c);
    if (b == 4 && ++c == 5) {
        a -= b++;
    } else {
        c += 10;
    }
    printf("%d\\t%d\\n%d\\n", a, b, c);
    return 0;
}`,
      expectedOutput: `8 4 4
4\t5
5`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `8 4 4
4\t5
5`,
      detailedExplanation:
        '1) `12 ^ 4 = 1100 ^ 0100 = 1000 = 8`. `9 >> 1 = 4`. İlk satır: `8 4 4`.\n' +
        '2) `b == 4` doğru, `++c` ile `c=5`, `5 == 5` doğru olduğundan `if` gövdesi çalışır: `a = 8 - 4 = 4`, ardından `b++` ile `b=5`.\n' +
        '3) Son `printf` `4\\t5` ve alt satırda `5` basar.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (Bit işlemleri, ++/--, \\t ve \\n)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['`a -= b++;` ifadesinde önce `a - b` hesaplanır (`b=4` kullanılır), sonra `b` 5 olur.'],
      rubric: buildCodeOutputRubric('exam-5-q1b-1'),
    },
    {
      id: 'exam-5-q1b-2',
      examId: 'exam-5',
      groupNumber: 1,
      subLabel: '1b-2',
      type: 'code_output',
      topic: 'Basamak Ayrıştırma ve Döngü',
      difficulty: 'Zor',
      points: 7.5,
      title: 'Soru 1b-2 — Basamak Bazlı İç Döngü Toplamı',
      prompt: 'Aşağıdaki C programının ekran çıktısını yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int n = 425, d, s = 0;
    while (n > 0) {
        d = n % 10;
        for (int k = 1; k <= d; k++) {
            s += k;
        }
        printf("d=%d s=%d\\n", d, s);
        n /= 10;
    }
    return 0;
}`,
      expectedOutput: `d=5 s=15
d=2 s=18
d=4 s=28`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `d=5 s=15
d=2 s=18
d=4 s=28`,
      detailedExplanation:
        'Sırasıyla basamaklar `5`, `2`, `4` ayrıştırılır. `s` değişkeni sıfırlanmadığı için birikimli olarak `1+..+5=15`, ardından `+1+2=18`, ardından `+1+2+3+4=28` olur.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b & Soru 2 birleşik mantık',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['`s` değişkeninin `while` içinde değil dışında sıfırlandığına dikkat edin!'],
      rubric: buildCodeOutputRubric('exam-5-q1b-2'),
    },
    {
      id: 'exam-5-q2',
      examId: 'exam-5',
      groupNumber: 2,
      subLabel: '2',
      type: 'algorithm_flowchart',
      topic: 'Algoritma ve Akış Diyagramı (Sentinel Döngüsü)',
      difficulty: 'Zor',
      points: 15,
      title: 'Soru 2 — Sentinel (-1) Kontrollü 3\'ün Katları Analizi',
      prompt:
        'Kullanıcı `-1` girene kadar sürekli tamsayı okuyan ve girilen pozitif sayılar arasından **3\'e tam bölünenlerin** adedini, toplamını ve ortalamasını (hiç yoksa ortalama 0) bulup yazdıran algoritmayı ve akış diyagramını oluşturunuz.',
      referenceSolution: `Adım 1: Başla
Adım 2: toplam = 0, adet = 0, ort = 0 olarak ata.
Adım 3: sayi değerini oku.
Adım 4: Eğer sayi == -1 ise Adım 7'ye git.
Adım 5: Eğer sayi > 0 ve sayi % 3 == 0 ise toplam = toplam + sayi; adet = adet + 1
Adım 6: Adım 3'e git.
Adım 7: Eğer adet > 0 ise ort = toplam / adet
Adım 8: adet, toplam ve ort değerlerini yazdır.
Adım 9: Bitir`,
      detailedExplanation:
        '`-1` sentinel (nöbetçi) bitiş değeridir ve işleme dahil edilmemelidir. Döngü çıkışında `adet > 0` kontrolü sıfıra bölmeyi önler.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 2 (Döngü ve karar düğümlü algoritma + akış diyagramı)',
      evaluationMethod: 'Yapısal akış diyagramı graf kontrolü + EVREN/rubrik değerlendirmesi',
      hints: ['`-1` değerinin kendisi 3\'e bölünmese de başka negatif sayıları elemek için `sayi > 0 && sayi % 3 == 0` kontrolü ekleyin.'],
      rubric: buildAlgorithmFlowchartRubric('exam-5-q2'),
      flowchartTask: {
        initialNodes: [
          { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
          { id: 'n2', kind: 'process', label: 'toplam=0, adet=0, ort=0', x: 260, y: 95 },
        ],
        initialEdges: [{ id: 'e1', from: 'n1', to: 'n2', label: '' }],
        requiredConcepts: ['-1', '% 3', 'toplam', 'adet', 'ort'],
        expectedLoop: true,
        expectedDecisionCount: 3,
        referenceFlowchart: {
          nodes: [
            { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
            { id: 'n2', kind: 'process', label: 'toplam=0, adet=0, ort=0', x: 260, y: 90 },
            { id: 'n3', kind: 'io', label: 'sayi oku', x: 260, y: 170 },
            { id: 'n4', kind: 'decision', label: 'sayi == -1 ?', x: 260, y: 255 },
            { id: 'n5', kind: 'decision', label: 'sayi > 0 && sayi % 3 == 0 ?', x: 260, y: 350 },
            { id: 'n6', kind: 'process', label: 'toplam += sayi; adet++', x: 470, y: 350 },
            { id: 'n7', kind: 'decision', label: 'adet > 0 ?', x: 60, y: 255 },
            { id: 'n8', kind: 'process', label: 'ort = toplam / adet', x: 60, y: 350 },
            { id: 'n9', kind: 'io', label: 'adet, toplam, ort yazdır', x: 60, y: 445 },
            { id: 'n10', kind: 'end', label: 'Bitir', x: 60, y: 530 },
          ],
          edges: [
            { id: 'e1', from: 'n1', to: 'n2', label: '' },
            { id: 'e2', from: 'n2', to: 'n3', label: '' },
            { id: 'e3', from: 'n3', to: 'n4', label: '' },
            { id: 'e4', from: 'n4', to: 'n5', label: 'H' },
            { id: 'e5', from: 'n5', to: 'n6', label: 'E' },
            { id: 'e6', from: 'n6', to: 'n3', label: '' },
            { id: 'e7', from: 'n5', to: 'n3', label: 'H' },
            { id: 'e8', from: 'n4', to: 'n7', label: 'E' },
            { id: 'e9', from: 'n7', to: 'n8', label: 'E' },
            { id: 'e10', from: 'n8', to: 'n9', label: '' },
            { id: 'e11', from: 'n7', to: 'n9', label: 'H' },
            { id: 'e12', from: 'n9', to: 'n10', label: '' },
          ],
        },
      },
    },
    {
      id: 'exam-5-q3',
      examId: 'exam-5',
      groupNumber: 3,
      subLabel: '3',
      type: 'c_coding',
      topic: 'Senaryo Tabanlı C Programlama (Toptan Sipariş ve İskonto)',
      difficulty: 'Zor',
      points: 20,
      title: 'Soru 3 — E-Ticaret Toptan Sipariş İskonto ve Kargo Otomasyonu',
      prompt:
        'Bir toptan sipariş sistemine bayi kodu **7788** ve parola **6655** (tamsayı) doğru girilene kadar doğrulama döngüsü çalışmalıdır.\n\n' +
        'Giriş sonrası sırasıyla `birimFiyat` (`float`), `adet` (`int`) ve tek ürün `agirlik` (`float` kg) okunur:\n' +
        '- Sipariş adedine göre iskonto:\n' +
        '  - `1 - 10` adet: `%0`\n' +
        '  - `11 - 50` adet: `%10`\n' +
        '  - `51 - 100` adet: `%18`\n' +
        '  - `100` üzeri: `%25`\n' +
        '- İskontolu tutar (`indirimli = birimFiyat * adet * (1 - oran)`) hesaplanır.\n' +
        '- Toplam kargo ağırlığı `toplamAgirlik = adet * agirlik` olarak bulunur:\n' +
        '  - `toplamAgirlik <= 20` ise kargo `50 TL` (Sınıf: `Hafif`)\n' +
        '  - `20 < toplamAgirlik <= 100` ise kargo `120 TL` (Sınıf: `Orta`)\n' +
        '  - `toplamAgirlik > 100` ise kargo `250 TL` (Sınıf: `Agir`)\n' +
        '- `odenecek = indirimli + kargo` olup çıktı formatı: `Sinif=<Hafif|Orta|Agir> Net=%.2f`\n\n' +
        '**Örnek Girdi:** `7788 6655  100 20 1.5` -> 20 adet (%10 iskonto = 1800), ağırlık = 30 kg (Orta, +120 kargo) -> `Sinif=Orta Net=1920.00`',
      starterCode: `#include <stdio.h>

int main(void) {
    int bayi, parola, adet;
    float birimFiyat, agirlik, oran = 0.0f, indirimli, toplamAgirlik, kargo, net;

    // Doğrulama, iskonto ve kargo sınıfı hesabını yazınız

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int bayi, parola, adet;
    float birimFiyat, agirlik, oran = 0.0f, indirimli, toplamAgirlik, kargo, net;

    do {
        if (scanf("%d %d", &bayi, &parola) != 2) {
            return 0;
        }
    } while (bayi != 7788 || parola != 6655);

    if (scanf("%f %d %f", &birimFiyat, &adet, &agirlik) != 3) {
        return 0;
    }

    if (adet <= 10) {
        oran = 0.0f;
    } else if (adet <= 50) {
        oran = 0.10f;
    } else if (adet <= 100) {
        oran = 0.18f;
    } else {
        oran = 0.25f;
    }

    indirimli = birimFiyat * adet * (1.0f - oran);
    toplamAgirlik = adet * agirlik;

    if (toplamAgirlik <= 20.0f) {
        kargo = 50.0f;
        net = indirimli + kargo;
        printf("Sinif=Hafif Net=%.2f\\n", net);
    } else if (toplamAgirlik <= 100.0f) {
        kargo = 120.0f;
        net = indirimli + kargo;
        printf("Sinif=Orta Net=%.2f\\n", net);
    } else {
        kargo = 250.0f;
        net = indirimli + kargo;
        printf("Sinif=Agir Net=%.2f\\n", net);
    }

    return 0;
}
`,
      detailedExplanation:
        'Bu soru iki bağımsız kademeli karar ağacını (adet bazlı iskonto + toplam ağırlık bazlı kargo sınıfı) bir arada yönetmeyi gerektirir. İskonto yalnızca ürün tutarına uygulanır, kargo bedeli iskonto sonrası eklenir.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 3 (Çok aşamalı gerçek senaryo otomasyonu)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['İskonto kargo ücretine değil yalnızca `birimFiyat * adet` tutarına uygulanmalıdır.'],
      rubric: buildCodingRubric('exam-5-q3', {
        logic: 'Doğrulama + iskonto + kargo sınıfı ve net toplam hesabı.',
        variables: 'Uygun int ve float değişkenler.',
        controlFlow: 'do-while ve iki ayrı if-else if-else bloğu.',
        testAccuracy: 'Sınır adetler (10, 50, 100) ve sınır ağırlıklar (20, 100) testleri.',
        outputFormat: '`Sinif=... Net=%.2f` çıktı formatı.',
      }),
      testCases: [
        {
          id: 'e5-q3-t1',
          name: '10 adet sınır (%0 iskonto) + Hafif kargo (20 kg)',
          category: 'boundary',
          input: '7788 6655\n50 10 2.0\n',
          expectedOutput: 'Sinif=Hafif Net=550.00',
          requiredKeywords: ['Sinif=Hafif', 'Net'],
          requiredNumbers: [550.0],
        },
        {
          id: 'e5-q3-t2',
          name: 'Hatalı giriş + 20 adet (%10) + Orta kargo',
          category: 'normal',
          input: '1111 6655\n7788 6655\n100 20 1.5\n',
          expectedOutput: 'Sinif=Orta Net=1920.00',
          requiredKeywords: ['Sinif=Orta', 'Net'],
          requiredNumbers: [1920.0],
        },
        {
          id: 'e5-q3-t3',
          name: '100 adet sınır (%18) + Orta sınır (100 kg)',
          category: 'boundary',
          input: '7788 6655\n10 100 1.0\n',
          expectedOutput: 'Sinif=Orta Net=940.00',
          requiredKeywords: ['Sinif=Orta', 'Net'],
          requiredNumbers: [940.0],
        },
        {
          id: 'e5-q3-t4',
          name: '100 üzeri (%25) + Ağır kargo',
          category: 'edge',
          input: '7788 6655\n20 120 1.2\n',
          expectedOutput: 'Sinif=Agir Net=2050.00',
          requiredKeywords: ['Sinif=Agir', 'Net'],
          requiredNumbers: [2050.0],
        },
        {
          id: 'e5-q3-t5',
          name: 'Birim fiyat 0 olan numune siparişi',
          category: 'negative_zero',
          input: '7788 6655\n0 5 1.0\n',
          expectedOutput: 'Sinif=Hafif Net=50.00',
          requiredKeywords: ['Sinif=Hafif', 'Net'],
          requiredNumbers: [50.0],
        },
      ],
    },
    {
      id: 'exam-5-q4',
      examId: 'exam-5',
      groupNumber: 4,
      subLabel: '4',
      type: 'c_coding',
      topic: 'Tek Boyutlu Dizilerde Filtreleme ve Maksimum Bulma',
      difficulty: 'Zor',
      points: 20,
      title: 'Soru 4 — Sismik Sarsıntı Filtreleme ve En Büyük Şiddet',
      prompt:
        'Bir gözlem istasyonundan alınan **10 adet** sismik şiddet ölçümü (`float siddet[10]`) ve ardından `kritikSinir` (`float`) okunacaktır:\n\n' +
        '1. `kritikSinir` değerinden **kesin büyük** olan ölçümleri `kritik[10]` dizisine aktarınız.\n' +
        '2. `kritik` dizisindeki değerleri sırayla `%.2f` biçiminde yazdırınız.\n' +
        '3. Aktarılan değerlerin ortalamasını `Ortalama=%.2f` ve içlerindeki **en büyük (maksimum)** değeri `Maks=%.2f` biçiminde yazdırınız (eşleşen yoksa `Yok`, `Ortalama=0.00`, `Maks=0.00`).\n\n' +
        '**Örnek Girdi:** `2.1 4.5 3.0 5.2 1.8 4.0 6.1 3.9 2.5 4.8  4.0`\n' +
        '**Beklenen Çıktı:**\n`4.50 5.20 6.10 4.80`\n`Ortalama=5.15`\n`Maks=6.10`',
      starterCode: `#include <stdio.h>

int main(void) {
    float siddet[10], kritik[10];
    float kritikSinir, toplam = 0.0f, maks = 0.0f;
    int i, sayac = 0;

    // 10 sismik veriyi okuyup filtreleyin, ortalama ve maksimumu bulun

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    float siddet[10], kritik[10];
    float kritikSinir, toplam = 0.0f, maks = 0.0f;
    int i, sayac = 0;

    for (i = 0; i < 10; i++) {
        scanf("%f", &siddet[i]);
    }
    scanf("%f", &kritikSinir);

    for (i = 0; i < 10; i++) {
        if (siddet[i] > kritikSinir) {
            kritik[sayac] = siddet[i];
            toplam += siddet[i];
            if (sayac == 0 || siddet[i] > maks) {
                maks = siddet[i];
            }
            sayac++;
        }
    }

    if (sayac == 0) {
        printf("Yok\\nOrtalama=0.00\\nMaks=0.00\\n");
    } else {
        for (i = 0; i < sayac; i++) {
            printf("%.2f", kritik[i]);
            if (i < sayac - 1) {
                printf(" ");
            }
        }
        printf("\\nOrtalama=%.2f\\nMaks=%.2f\\n", toplam / sayac, maks);
    }

    return 0;
}
`,
      detailedExplanation:
        'Maksimum değer `sayac == 0 || siddet[i] > maks` koşuluyla güncellenir; böylece negatif değerler söz konusu olduğunda dahi `maks = 0` varsayımından kaynaklı hatalar önlenir.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 4 (Tek boyutlu dizi filtreleme + ortalama + maksimum)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['İlk eşleşen elemanı (`sayac == 0`) doğrudan `maks` başlangıç değeri olarak atayın.'],
      rubric: buildCodingRubric('exam-5-q4', {
        logic: 'Filtreleme, ikinci diziye aktarma, ortalama ve maksimum hesabı.',
        variables: 'siddet[10], kritik[10] float dizileri ve toplam, maks, sayac.',
        controlFlow: 'Filtreleme döngüsü, ilk elemanla maks atama ve sayac==0 koruması.',
        testAccuracy: 'Negatif değerler, sıfır eşleşme, sınır eşitliği ve tümü eşit testleri.',
        outputFormat: 'Filtrelenen değerler, `Ortalama=%.2f` ve `Maks=%.2f`.',
      }),
      testCases: [
        {
          id: 'e5-q4-t1',
          name: 'Normal sismik kayıtlar',
          category: 'normal',
          input: '2.1 4.5 3.0 5.2 1.8 4.0 6.1 3.9 2.5 4.8 4.0\n',
          expectedOutput: '4.50 5.20 6.10 4.80\nOrtalama=5.15\nMaks=6.10',
          requiredNumbers: [4.5, 5.2, 6.1, 4.8, 5.15, 6.1],
          requiredKeywords: ['Ortalama', 'Maks'],
        },
        {
          id: 'e5-q4-t2',
          name: 'Negatif ölçüm değerleri (maks negatif kalabilmeli)',
          category: 'negative_zero',
          input: '-5.0 -2.0 -8.0 -1.5 -3.0 -9.0 -4.0 -6.0 -7.0 -2.5 -4.0\n',
          expectedOutput: '-2.00 -1.50 -3.00 -2.50\nOrtalama=-2.25\nMaks=-1.50',
          requiredNumbers: [-2.0, -1.5, -3.0, -2.5, -2.25, -1.5],
          requiredKeywords: ['Ortalama', 'Maks'],
        },
        {
          id: 'e5-q4-t3',
          name: 'Tüm değerler sınıra eşit (0 eşleşme)',
          category: 'equal_values',
          input: '3.0 3.0 3.0 3.0 3.0 3.0 3.0 3.0 3.0 3.0 3.0\n',
          expectedOutput: 'Yok\nOrtalama=0.00\nMaks=0.00',
          requiredNumbers: [0.0, 0.0],
          requiredKeywords: ['Ortalama', 'Maks'],
        },
        {
          id: 'e5-q4-t4',
          name: 'Tek eşleşen eleman',
          category: 'boundary',
          input: '1.0 2.0 3.0 4.0 5.0 6.0 7.0 8.0 9.0 9.5 9.0\n',
          expectedOutput: '9.50\nOrtalama=9.50\nMaks=9.50',
          requiredNumbers: [9.5, 9.5, 9.5],
          requiredKeywords: ['Ortalama', 'Maks'],
        },
        {
          id: 'e5-q4-t5',
          name: 'Tüm ölçümler sınır üstü',
          category: 'edge',
          input: '5.0 6.0 7.0 8.0 9.0 5.0 6.0 7.0 8.0 9.0 1.0\n',
          expectedOutput: '5.00 6.00 7.00 8.00 9.00 5.00 6.00 7.00 8.00 9.00\nOrtalama=7.00\nMaks=9.00',
          requiredNumbers: [5.0, 6.0, 7.0, 8.0, 9.0, 5.0, 6.0, 7.0, 8.0, 9.0, 7.0, 9.0],
          requiredKeywords: ['Ortalama', 'Maks'],
        },
      ],
    },
    {
      id: 'exam-5-q5',
      examId: 'exam-5',
      groupNumber: 5,
      subLabel: '5',
      type: 'c_coding',
      topic: 'Bütünleşik C Programlama (Paralel 1B Dizilerde Burs Puanı)',
      difficulty: 'Zor',
      points: 20,
      title: 'Soru 5 — Burs Değerlendirme ve Sıralamasız Filtreleme',
      prompt:
        'Burs başvurusu yapan **6 öğrencinin** akademik ortalamaları `float gano[6]` (0.00–4.00 arası) ve gelir puanları `int gelir[6]` (0–100 arası; düşük gelir puanı daha yüksek ihtiyaç demektir) klavyeden okunacaktır.\n\n' +
        '1. Her öğrenci için burs puanını `puan[i] = gano[i] * 20.0f + (100 - gelir[i]) * 0.2f` formülüyle `float puan[6]` dizisine hesaplayınız.\n' +
        '2. 6 öğrencinin puanlarını sırayla `%.2f` biçiminde yazdırınız.\n' +
        '3. Ortalama burs puanını `OrtPuan=%.2f`, en yüksek burs puanını `EnYuksek=%.2f` ve **70.00 ve üzeri** (`>= 70.00`) puan alarak bursu kazanan öğrenci sayısını `Kazanan=%d` biçiminde yazdırınız.\n\n' +
        '**Örnek Girdi:**\n`3.50 2.80 3.20 3.90 2.00 3.00` (gano)\n`20 50 40 10 80 30` (gelir)\n' +
        '**Beklenen Çıktı:**\n`86.00 66.00 76.00 96.00 44.00 74.00`\n`OrtPuan=73.67`\n`EnYuksek=96.00`\n`Kazanan=4`',
      starterCode: `#include <stdio.h>

int main(void) {
    float gano[6], puan[6];
    int gelir[6];
    float toplam = 0.0f, enYuksek = 0.0f;
    int i, kazanan = 0;

    // 6 GANO ve 6 gelir değeri okuyup burs puanı analizi yapın

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    float gano[6], puan[6];
    int gelir[6];
    float toplam = 0.0f, enYuksek = 0.0f;
    int i, kazanan = 0;

    for (i = 0; i < 6; i++) {
        scanf("%f", &gano[i]);
    }
    for (i = 0; i < 6; i++) {
        scanf("%d", &gelir[i]);
    }

    for (i = 0; i < 6; i++) {
        puan[i] = gano[i] * 20.0f + (100 - gelir[i]) * 0.2f;
        toplam += puan[i];
        if (i == 0 || puan[i] > enYuksek) {
            enYuksek = puan[i];
        }
        if (puan[i] >= 70.0f) {
            kazanan++;
        }
    }

    for (i = 0; i < 6; i++) {
        printf("%.2f", puan[i]);
        if (i < 5) {
            printf(" ");
        }
    }
    printf("\\nOrtPuan=%.2f\\nEnYuksek=%.2f\\nKazanan=%d\\n", toplam / 6.0f, enYuksek, kazanan);

    return 0;
}
`,
      detailedExplanation:
        'Paralel üç tek boyutlu dizi (`gano[6]`, `gelir[6]`, `puan[6]`) tek döngüde işlenerek formül uygulanır, ardından sıralama gerektirmeden maksimum değer ve `>= 70.0` kazanan sayısı belirlenir.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tek boyutlu dizilerde sıralamasız karşılaştırma, maksimum, ortalama ve sayım',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['`enYuksek` değerini ilk öğrenci (`i == 0`) ile başlatıp döngü içinde güncelleyin.'],
      rubric: buildCodingRubric('exam-5-q5', {
        logic: 'Burs puanı formülü, ortalama, maksimum ve baraj kontrolü mantığı.',
        variables: 'gano[6], puan[6] (float) ve gelir[6] (int) dizileri.',
        controlFlow: 'Ayrı okuma/işleme döngüleri ve >= 70.0 baraj koşulu.',
        testAccuracy: 'Sınır 70.00, sıfır puan, tam puan ve tümü eşit testlerini geçme.',
        outputFormat: '6 puan, `OrtPuan=%.2f`, `EnYuksek=%.2f`, `Kazanan=%d`.',
      }),
      testCases: [
        {
          id: 'e5-q5-t1',
          name: 'Normal burs başvuru listesi',
          category: 'normal',
          input: '3.50 2.80 3.20 3.90 2.00 3.00\n20 50 40 10 80 30\n',
          expectedOutput: '86.00 66.00 76.00 96.00 44.00 74.00\nOrtPuan=73.67\nEnYuksek=96.00\nKazanan=4',
          requiredNumbers: [86.0, 66.0, 76.0, 96.0, 44.0, 74.0, 73.67, 96.0, 4],
          requiredKeywords: ['OrtPuan', 'EnYuksek', 'Kazanan'],
        },
        {
          id: 'e5-q5-t2',
          name: 'Tam baraj sınır değeri (70.00)',
          category: 'boundary',
          input: '3.00 2.50 3.50 3.00 2.90 4.00\n50 0 100 51 40 100\n',
          expectedOutput: '70.00 70.00 70.00 69.80 70.00 80.00\nOrtPuan=71.63\nEnYuksek=80.00\nKazanan=5',
          requiredNumbers: [70.0, 70.0, 70.0, 69.8, 70.0, 80.0, 71.63, 80.0, 5],
          requiredKeywords: ['OrtPuan', 'EnYuksek', 'Kazanan'],
        },
        {
          id: 'e5-q5-t3',
          name: 'Minimum değerler (0 puan)',
          category: 'negative_zero',
          input: '0.0 0.0 0.0 0.0 0.0 0.0\n100 100 100 100 100 100\n',
          expectedOutput: '0.00 0.00 0.00 0.00 0.00 0.00\nOrtPuan=0.00\nEnYuksek=0.00\nKazanan=0',
          requiredNumbers: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0],
          requiredKeywords: ['OrtPuan', 'EnYuksek', 'Kazanan'],
        },
        {
          id: 'e5-q5-t4',
          name: 'Maksimum değerler (100 puan)',
          category: 'equal_values',
          input: '4.0 4.0 4.0 4.0 4.0 4.0\n0 0 0 0 0 0\n',
          expectedOutput: '100.00 100.00 100.00 100.00 100.00 100.00\nOrtPuan=100.00\nEnYuksek=100.00\nKazanan=6',
          requiredNumbers: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 6],
          requiredKeywords: ['OrtPuan', 'EnYuksek', 'Kazanan'],
        },
        {
          id: 'e5-q5-t5',
          name: 'Hiç kazanan yok',
          category: 'edge',
          input: '2.0 2.5 1.8 2.2 2.9 2.4\n50 60 20 80 50 10\n',
          expectedOutput: '50.00 58.00 52.00 48.00 68.00 66.00\nOrtPuan=57.00\nEnYuksek=68.00\nKazanan=0',
          requiredNumbers: [50.0, 58.0, 52.0, 48.0, 68.0, 66.0, 57.0, 68.0, 0],
          requiredKeywords: ['OrtPuan', 'EnYuksek', 'Kazanan'],
        },
      ],
    },
  ],
};
