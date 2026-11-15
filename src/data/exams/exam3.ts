import type { ExamDefinition } from '../../shared/types.js';
import {
  buildAlgorithmFlowchartRubric,
  buildCodeOutputRubric,
  buildCodingRubric,
  buildMcqRubric,
} from './rubricTemplates.js';

export const exam3: ExamDefinition = {
  id: 'exam-3',
  code: 'ABM-101 / DENEME-03',
  title: 'Deneme 3 — Muhakeme ve Sınır Durumları',
  subtitle: 'Tür dönüşümü tuzakları, asal sayı akış diyagramı, kademeli fatura ve stok takibi',
  difficulty: 'Orta-Üst (Muhakeme Odaklı)',
  defaultDurationMinutes: 60,
  totalPoints: 100,
  description:
    'De Morgan yasaları, do-while sınır koşulu, asal sayı algoritması, üç kademeli elektrik tüketim tarifesi ve iki paralel dizili stok güncelleme içeren orta-üst düzey vize provası.',
  pdfAlignmentNotes:
    'Ezber yerine mantıksal izleme ve sınır durumu analizi ağırlıklıdır; tüm konular tek boyutlu dizi sınırı içindedir.',
  questions: [
    {
      id: 'exam-3-q1a-1',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1a-1',
      type: 'multiple_choice',
      topic: 'do-while ve while Farkı',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-1 — Koşul Başlangıçta Yanlışken do-while',
      prompt: 'Aşağıdaki kod çalıştırıldığında ekrana ne yazdırılır?',
      givenCode: `int x = 10;
do {
    x += 5;
} while (x < 10);
printf("%d", x);`,
      options: [
        { id: 'a', text: '10' },
        { id: 'b', text: '15' },
        { id: 'c', text: '5' },
        { id: 'd', text: '20' },
        { id: 'e', text: 'Sonsuz döngüye girer' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'Bu sonuç `while (x < 10)` döngüsünde alınırdı; `do-while` koşula bakmadan gövdeyi en az 1 kez çalıştırır.',
        c: 'x başlangıçta 10 olduğu için 5 eklenince 15 olur.',
        d: 'İlk adımda x=15 olduktan sonra `15 < 10` yanlış olduğundan döngü ikinci kez dönmez.',
        e: 'Koşul `15 < 10` yanlış olduğu için döngü hemen sonlanır.',
      },
      referenceSolution: 'b) 15',
      detailedExplanation:
        '`do-while` son-kontrollü döngüdür. Gövde en az bir kez çalıştığı için `x` 15 olur, ardından `15 < 10` koşulu yanlış çıktığından döngüden çıkılır.',
      pdfCompetencyMatch: 'Müfredat kapsamı: while vs do-while döngü davranışı',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`do-while` döngüsünde koşul gövdenin başında değil sonunda sınanır.'],
      rubric: buildMcqRubric('exam-3-q1a-1'),
    },
    {
      id: 'exam-3-q1a-2',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1a-2',
      type: 'multiple_choice',
      topic: 'Tür Dönüşümü (Type Casting)',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-2 — Açık Tür Dönüşümünün Yeri',
      prompt:
        '`int a = 7, b = 2;` için `float r1 = (float)(a / b);` ve `float r2 = (float)a / b;` tanımlamalarında `r1` ve `r2` değerleri sırasıyla ne olur?',
      options: [
        { id: 'a', text: '3.5 ve 3.5' },
        { id: 'b', text: '3.0 ve 3.5' },
        { id: 'c', text: '3.5 ve 3.0' },
        { id: 'd', text: '3.0 ve 3.0' },
        { id: 'e', text: '4.0 ve 3.5' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: '`r1` içinde parantez `(a / b)` önce iki `int` arasında bölme yaptığı için `3` üretir; `(float)` dönüşümü bölmeden sonra uygulanır.',
        c: 'Parantez etkisini ters yorumlamışsınız: `(float)a / b` ifadesinde `a` bölmeden önce float olur.',
        d: '`r2` ifadesinde bir operand float olunca diğer operand (`b`) otomatik float\'a yükseltilir, sonuç 3.5 olur.',
        e: 'Tamsayı bölmesi yuvarlama yapmaz, ondalığı kırpar (`7 / 2 = 3`).',
      },
      referenceSolution: 'b) 3.0 ve 3.5',
      detailedExplanation:
        '`r1` için önce `7 / 2 = 3` (tamsayı bölmesi) yapılır, sonra 3 float\'a çevrilir (`3.0`). `r2` için önce `a` float (`7.0f`) olur, ardından `7.0f / 2 = 3.5f` hesaplanır.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tür dönüşümleri ve tamsayı bölmesi',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['Parantez `(a / b)` işleminin türünü değiştirmeden önce bölmenin bitmesine neden olur.'],
      rubric: buildMcqRubric('exam-3-q1a-2'),
    },
    {
      id: 'exam-3-q1a-3',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1a-3',
      type: 'multiple_choice',
      topic: 'Mantıksal İfadeler ve De Morgan',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-3 — De Morgan Eşdeğerliği',
      prompt: 'C dilinde `!(x > 5 && y <= 10)` mantıksal ifadesi aşağıdakilerden hangisine her zaman denktir?',
      options: [
        { id: 'a', text: 'x <= 5 && y > 10' },
        { id: 'b', text: 'x < 5 || y > 10' },
        { id: 'c', text: 'x <= 5 || y > 10' },
        { id: 'd', text: 'x <= 5 || y >= 10' },
        { id: 'e', text: '!(x > 5) && !(y <= 10)' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: 'De Morgan kuralına göre `!(A && B)` açılımında `&&` bağlacı `||` bağlacına dönüşmelidir.',
        b: '`x > 5` koşulunun tersi `x < 5` değil `x <= 5` (5 dahil!) olmalıdır.',
        d: '`y <= 10` koşulunun tersi `y >= 10` değil `y > 10` (10 hariç!) olmalıdır.',
        e: 'Değil (`!`) paranteze dağıtılırken aradaki `&&` bağlacı mutlaka `||` olur.',
      },
      referenceSolution: 'c) x <= 5 || y > 10',
      detailedExplanation:
        'De Morgan kuralı: `!(A && B) ≡ (!A) || (!B)`. Burada `!(x > 5)` -> `x <= 5`, `!(y <= 10)` -> `y > 10` olur.',
      pdfCompetencyMatch: 'Müfredat kapsamı: İlişkisel ve mantıksal operatörler',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`>` tersi `<=`, `<=` tersi `>`, `&&` tersi `||` olur.'],
      rubric: buildMcqRubric('exam-3-q1a-3'),
    },
    {
      id: 'exam-3-q1a-4',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1a-4',
      type: 'multiple_choice',
      topic: 'Sabit Tanımlama',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-4 — #define ile Sabit Kullanımı',
      prompt:
        '`#define KARE(x) x * x` makrosu tanımlanmışsa `int s = KARE(2 + 3);` ifadesinde `s` değeri kaç olur?',
      options: [
        { id: 'a', text: '25' },
        { id: 'b', text: '11' },
        { id: 'c', text: '13' },
        { id: 'd', text: '10' },
        { id: 'e', text: 'Derleme hatası' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'Önişlemci makrosu metin yerine koyma yapar; `(2 + 3) * (2 + 3)` değil `2 + 3 * 2 + 3` biçiminde açılır!',
        c: 'Çarpma önceliğine göre `3 * 2 = 6` ardından `2 + 6 + 3 = 11` elde edilir.',
        d: 'İki terim arasında toplama değil çarpma vardır (`3 * 2`).',
        e: 'Geçerli bir C önişlemci ikamesidir, hata vermez.',
      },
      referenceSolution: 'b) 11',
      detailedExplanation:
        '`#define` metinsel ikame yaptığı için `KARE(2 + 3)` kodu `2 + 3 * 2 + 3` şekline dönüşür. Çarpma önceliğinden dolayı `2 + 6 + 3 = 11` hesaplanır.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Sabitler ve önişlemci direktifleri',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`#define` parametreleri parantezsiz ise `x` yerine doğrudan `2 + 3` metni yazılır.'],
      rubric: buildMcqRubric('exam-3-q1a-4'),
    },
    {
      id: 'exam-3-q1a-5',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1a-5',
      type: 'multiple_choice',
      topic: 'Tek Boyutlu Diziler',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-5 — Dizi İndisleri ve İlk Değer Atama',
      prompt:
        '`int d[5] = {4, 9, 2};` şeklinde tanımlanan tek boyutlu dizi için `d[1] + d[4]` toplamı kaçtır?',
      options: [
        { id: 'a', text: '4' },
        { id: 'b', text: '9' },
        { id: 'c', text: '11' },
        { id: 'd', text: '6' },
        { id: 'e', text: 'Tanımsız çöp değer' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'C dilinde dizi indisleri 0\'dan başlar; `d[1]` ilk eleman (4) değil ikinci eleman (9)\'dur.',
        c: '`d[2]` (2) ile `d[1]` (9)\'u toplamışsınız; `d[4]` değeri 0\'dır.',
        d: '`d[0] + d[2]` toplamışsınız.',
        e: 'Kısmi ilk değer ataması (`{4, 9, 2}`) yapıldığında kalan elemanlar (`d[3]`, `d[4]`) C standardınca otomatik `0` yapılır.',
      },
      referenceSolution: 'b) 9',
      detailedExplanation:
        '0-tabanlı indekslemede `d[0]=4`, `d[1]=9`, `d[2]=2` ve belirtilmeyen `d[3]=0`, `d[4]=0` olur. Böylece `9 + 0 = 9` elde edilir.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tek boyutlu dizilerin tanımlanması ve erişim',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['Kısmi başlatılan dizilerde eksik kalan son elemanlar otomatik 0 değerini alır.'],
      rubric: buildMcqRubric('exam-3-q1a-5'),
    },
    {
      id: 'exam-3-q1b-1',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1b-1',
      type: 'code_output',
      topic: 'while Döngüsü ve Operatör Yan Etkileri',
      difficulty: 'Orta-Üst',
      points: 7.5,
      title: 'Soru 1b-1 — Karmaşık Koşullu while İzleme',
      prompt: 'Aşağıdaki C programının ekran çıktısını eksiksiz yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int a = 2, b = 15;
    while (a < b) {
        if (a % 2 == 0) {
            b -= a;
        } else {
            b--;
        }
        printf("a=%d b=%d\\n", a, b);
        a += 2;
    }
    printf("Son:%d-%d\\n", a, b);
    return 0;
}`,
      expectedOutput: `a=2 b=13
a=4 b=9
a=6 b=3
Son:8-3`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `a=2 b=13
a=4 b=9
a=6 b=3
Son:8-3`,
      detailedExplanation:
        'Adım 1: a=2, b=15 (2<15), b=13 -> `a=2 b=13`, a=4.\nAdım 2: a=4, b=13 (4<13), b=9 -> `a=4 b=9`, a=6.\nAdım 3: a=6, b=9 (6<9), b=3 -> `a=6 b=3`, a=8.\n`8 < 3` yanlış olduğundan döngü biter ve `Son:8-3` yazdırılır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (Döngü ve değişken izleme)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['`a` her adımda 2 artıyor; bu yüzden hep çift kalır ve `if (a % 2 == 0)` kolu çalışır.'],
      rubric: buildCodeOutputRubric('exam-3-q1b-1'),
    },
    {
      id: 'exam-3-q1b-2',
      examId: 'exam-3',
      groupNumber: 1,
      subLabel: '1b-2',
      type: 'code_output',
      topic: 'İç İçe Döngüler ve Koşullu Yazdırma',
      difficulty: 'Orta-Üst',
      points: 7.5,
      title: 'Soru 1b-2 — Azalan İç İçe Döngü Deseni',
      prompt: 'Aşağıdaki C programının ekran çıktısını satır satır yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int i, j;
    for (i = 4; i >= 1; i--) {
        for (j = 1; j <= i; j++) {
            if ((i + j) % 2 == 0) {
                printf("%d", j);
            } else {
                printf("*");
            }
        }
        printf("\\n");
    }
    return 0;
}`,
      expectedOutput: `*2*4
1*3
*2
1`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `*2*4
1*3
*2
1`,
      detailedExplanation:
        '`i=4` için `j=1..4`: (4+1=5 tek `*`), (4+2=6 çift `2`), (4+3=7 tek `*`), (4+4=8 çift `4`) -> `*2*4`. Aynı mantık `i=3,2,1` için tekrar eder.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (İç içe döngü çıktı deseni)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['Her hücrede `i + j` toplamının çift mi tek mi olduğuna bakın; çiftse `j`, tekse `*` yazılır.'],
      rubric: buildCodeOutputRubric('exam-3-q1b-2'),
    },
    {
      id: 'exam-3-q2',
      examId: 'exam-3',
      groupNumber: 2,
      subLabel: '2',
      type: 'algorithm_flowchart',
      topic: 'Algoritma ve Akış Diyagramı (Asal Sayı ve Tam Bölenler)',
      difficulty: 'Orta-Üst',
      points: 15,
      title: 'Soru 2 — Asal Sayı ve Pozitif Tam Bölen Sayısı',
      prompt:
        'Dışarıdan girilen pozitif bir tamsayının (n >= 1) pozitif tam bölenlerinin sayısını bulan ve bu bilgiye göre sayının **asal** olup olmadığını ekrana yazdıran algoritmayı ve akış diyagramını oluşturunuz.',
      referenceSolution: `Adım 1: Başla
Adım 2: n değerini oku.
Adım 3: bolenSayisi = 0, i = 1 başlangıç değerlerini ata.
Adım 4: Eğer i > n ise Adım 7'ye git.
Adım 5: Eğer n % i == 0 ise bolenSayisi = bolenSayisi + 1
Adım 6: i = i + 1 yap ve Adım 4'e git.
Adım 7: bolenSayisi değerini yazdır.
Adım 8: Eğer bolenSayisi == 2 ise "Asal" yazdır, değilse "Asal Degil" yazdır.
Adım 9: Bitir`,
      detailedExplanation:
        'Pozitif bir tamsayının tam olarak **2** pozitif tam böleni (1 ve kendisi) varsa asal sayıdır (`1` sayısının 1 böleni olduğundan asal değildir). `i = 1..n` arası `n % i == 0` kontrolü hem bölen sayısını hem asallığı tek döngüde çözer.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 2 (Sayısal algoritma ve akış diyagramı)',
      evaluationMethod: 'Yapısal akış diyagramı graf kontrolü + EVREN/rubrik değerlendirmesi',
      hints: [
        'Bir sayının asal olması için pozitif tam bölen sayısının tam olarak 2 olması gerekir (bu kural `n = 1` için de doğru sonucu verir!).',
      ],
      rubric: buildAlgorithmFlowchartRubric('exam-3-q2'),
      flowchartTask: {
        initialNodes: [
          { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
          { id: 'n2', kind: 'io', label: 'n sayısını oku', x: 260, y: 100 },
        ],
        initialEdges: [{ id: 'e1', from: 'n1', to: 'n2', label: '' }],
        requiredConcepts: ['bolen', 'i', '%', 'asal', '2'],
        expectedLoop: true,
        expectedDecisionCount: 3,
        referenceFlowchart: {
          nodes: [
            { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
            { id: 'n2', kind: 'io', label: 'n sayısını oku', x: 260, y: 95 },
            { id: 'n3', kind: 'process', label: 'bolen = 0; i = 1', x: 260, y: 170 },
            { id: 'n4', kind: 'decision', label: 'i <= n ?', x: 260, y: 255 },
            { id: 'n5', kind: 'decision', label: 'n % i == 0 ?', x: 260, y: 350 },
            { id: 'n6', kind: 'process', label: 'bolen = bolen + 1', x: 460, y: 350 },
            { id: 'n7', kind: 'process', label: 'i = i + 1', x: 260, y: 455 },
            { id: 'n8', kind: 'decision', label: 'bolen == 2 ?', x: 60, y: 255 },
            { id: 'n9', kind: 'io', label: 'bolen ve "Asal" yazdır', x: 20, y: 365 },
            { id: 'n10', kind: 'io', label: 'bolen ve "Asal Degil" yazdır', x: 145, y: 365 },
            { id: 'n11', kind: 'end', label: 'Bitir', x: 75, y: 470 },
          ],
          edges: [
            { id: 'e1', from: 'n1', to: 'n2', label: '' },
            { id: 'e2', from: 'n2', to: 'n3', label: '' },
            { id: 'e3', from: 'n3', to: 'n4', label: '' },
            { id: 'e4', from: 'n4', to: 'n5', label: 'E' },
            { id: 'e5', from: 'n5', to: 'n6', label: 'E' },
            { id: 'e6', from: 'n6', to: 'n7', label: '' },
            { id: 'e7', from: 'n5', to: 'n7', label: 'H' },
            { id: 'e8', from: 'n7', to: 'n4', label: '' },
            { id: 'e9', from: 'n4', to: 'n8', label: 'H' },
            { id: 'e10', from: 'n8', to: 'n9', label: 'E' },
            { id: 'e11', from: 'n8', to: 'n10', label: 'H' },
            { id: 'e12', from: 'n9', to: 'n11', label: '' },
            { id: 'e13', from: 'n10', to: 'n11', label: '' },
          ],
        },
      },
    },
    {
      id: 'exam-3-q3',
      examId: 'exam-3',
      groupNumber: 3,
      subLabel: '3',
      type: 'c_coding',
      topic: 'Senaryo Tabanlı C Programlama (Kademeli Tarife)',
      difficulty: 'Orta-Üst',
      points: 20,
      title: 'Soru 3 — Elektrik Dağıtım Kademeli Fatura Sistemi',
      prompt:
        'Bir elektrik faturalama sisteminde abone yetkili kodu **5500** ve güvenlik anahtarı **1234** (tamsayı) doğru girilene kadar tekrar giriş istenmelidir.\n\n' +
        'Doğrulama sonrası sayacın `ilkEndeks` ve `sonEndeks` değerleri (tamsayı) okunur ve `tuketim = sonEndeks - ilkEndeks` hesaplanır.\n' +
        '- Eğer `tuketim < 0` ise ekrana `Hatali Endeks` yazdırınız.\n' +
        '- Aksi durumda **kademeli** tarife uygulanır:\n' +
        '  - İlk `150 kWh` için `1.50 TL/kWh`\n' +
        '  - `151 - 300 kWh` arası kısım için `2.20 TL/kWh`\n' +
        '  - `300 kWh` üzerindeki kısım için `3.10 TL/kWh`\n' +
        '- Ekrana `Tuketim=%d Fatura=%.2f` yazdırınız.\n\n' +
        '**Örnek Girdi:** `5500 1234  1000 1200` (tüketim = 200 -> 150*1.50 + 50*2.20 = 335.00)\n' +
        '**Beklenen Çıktı:** `Tuketim=200 Fatura=335.00`',
      starterCode: `#include <stdio.h>

int main(void) {
    int kod, anahtar, ilkEndeks, sonEndeks, tuketim;
    float fatura = 0.0f;

    // Doğrulama, tüketim farkı ve kademeli fatura hesabı

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int kod, anahtar, ilkEndeks, sonEndeks, tuketim;
    float fatura = 0.0f;

    do {
        if (scanf("%d %d", &kod, &anahtar) != 2) {
            return 0;
        }
    } while (kod != 5500 || anahtar != 1234);

    if (scanf("%d %d", &ilkEndeks, &sonEndeks) != 2) {
        return 0;
    }

    tuketim = sonEndeks - ilkEndeks;

    if (tuketim < 0) {
        printf("Hatali Endeks\\n");
    } else {
        if (tuketim <= 150) {
            fatura = tuketim * 1.50f;
        } else if (tuketim <= 300) {
            fatura = 150 * 1.50f + (tuketim - 150) * 2.20f;
        } else {
            fatura = 150 * 1.50f + 150 * 2.20f + (tuketim - 300) * 3.10f;
        }
        printf("Tuketim=%d Fatura=%.2f\\n", tuketim, fatura);
    }

    return 0;
}
`,
      detailedExplanation:
        'Kademeli tarifede tüm tüketimi tek fiyattan çarpmak yerine önceki kademelerin bedeli sabit eklenir (`150*1.50` ve `150*2.20`), yalnızca o kademeyi aşan kısım (`tuketim - 150` veya `tuketim - 300`) yüksek tarifeden çarpılır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 3 (Doğrulama + çok kademeli if-else mantığı)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['Kademeli hesaplamada 200 kWh tüketimin ilk 150 kWh\'i 1.50 TL, kalan 50 kWh\'i 2.20 TL\'den hesaplanır.'],
      rubric: buildCodingRubric('exam-3-q3', {
        logic: 'Giriş doğrulama, negatif endeks kontrolü ve dilimli kademeli tarife mantığı.',
        variables: 'kod, anahtar, ilkEndeks, sonEndeks, tuketim ve fatura değişkenleri.',
        controlFlow: 'do-while doğrulama ve iç içe/sıralı kademeli if-else blokları.',
        testAccuracy: '0 tüketim, 150/300 sınırları, 300+ ve hatalı endeks testlerini geçme.',
        outputFormat: '`Tuketim=%d Fatura=%.2f` veya `Hatali Endeks` çıktısı.',
      }),
      testCases: [
        {
          id: 'e3-q3-t1',
          name: '1. kademe sınır (150 kWh)',
          category: 'boundary',
          input: '5500 1234\n100 250\n',
          expectedOutput: 'Tuketim=150 Fatura=225.00',
          requiredKeywords: ['Tuketim', 'Fatura'],
          requiredNumbers: [150, 225.0],
        },
        {
          id: 'e3-q3-t2',
          name: 'Hatalı giriş sonrası 2. kademe (200 kWh)',
          category: 'normal',
          input: '5500 0000\n5500 1234\n1000 1200\n',
          expectedOutput: 'Tuketim=200 Fatura=335.00',
          requiredKeywords: ['Tuketim', 'Fatura'],
          requiredNumbers: [200, 335.0],
        },
        {
          id: 'e3-q3-t3',
          name: '3. kademe (350 kWh)',
          category: 'edge',
          input: '5500 1234\n500 850\n',
          expectedOutput: 'Tuketim=350 Fatura=710.00',
          requiredKeywords: ['Tuketim', 'Fatura'],
          requiredNumbers: [350, 710.0],
        },
        {
          id: 'e3-q3-t4',
          name: 'Sıfır tüketim (ilk == son)',
          category: 'equal_values',
          input: '5500 1234\n400 400\n',
          expectedOutput: 'Tuketim=0 Fatura=0.00',
          requiredKeywords: ['Tuketim', 'Fatura'],
          requiredNumbers: [0, 0.0],
        },
        {
          id: 'e3-q3-t5',
          name: 'Negatif tüketim (hatalı endeks)',
          category: 'negative_zero',
          input: '5500 1234\n800 750\n',
          expectedOutput: 'Hatali Endeks',
          requiredKeywords: ['Hatali Endeks'],
        },
      ],
    },
    {
      id: 'exam-3-q4',
      examId: 'exam-3',
      groupNumber: 4,
      subLabel: '4',
      type: 'c_coding',
      topic: 'Tek Boyutlu Dizide Çift Koşullu Filtreleme',
      difficulty: 'Orta-Üst',
      points: 20,
      title: 'Soru 4 — Sensör Verilerinde Pozitif ve Referans Üstü Filtreleme',
      prompt:
        'Bir elektronik devreden okunan **8 adet** (`float veri[8]`, negatif/sıfır/pozitif olabilir) voltaj farkı değeri ve ardından bir `referans` değeri girilecektir.\n\n' +
        '1. Hem **pozitif** (`veri[i] > 0`) hem de `referans` değerinden **kesin büyük** (`veri[i] > referans`) olan değerleri `filtre[8]` adlı ikinci diziye aktarınız.\n' +
        '2. Aktarılan değerleri sırayla `%.2f` biçiminde yazdırınız.\n' +
        '3. Aktarılan eleman sayısını `Adet=%d` ve ortalamasını `Ortalama=%.2f` biçiminde yazdırınız (eşleşen yoksa `Yok`, `Adet=0`, `Ortalama=0.00`).\n\n' +
        '**Örnek Girdi:** `-4.5 2.0 0.0 5.5 -1.0 3.5 1.5 6.0  2.0`\n' +
        '**Beklenen Çıktı:**\n`5.50 3.50 6.00`\n`Adet=3`\n`Ortalama=5.00`',
      starterCode: `#include <stdio.h>

int main(void) {
    float veri[8], filtre[8];
    float referans, toplam = 0.0f;
    int i, adet = 0;

    // 8 değeri ve referansı okuyup çift koşullu filtrelemeyi yapın

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    float veri[8], filtre[8];
    float referans, toplam = 0.0f;
    int i, adet = 0;

    for (i = 0; i < 8; i++) {
        scanf("%f", &veri[i]);
    }
    scanf("%f", &referans);

    for (i = 0; i < 8; i++) {
        if (veri[i] > 0.0f && veri[i] > referans) {
            filtre[adet] = veri[i];
            toplam += veri[i];
            adet++;
        }
    }

    if (adet == 0) {
        printf("Yok\\nAdet=0\\nOrtalama=0.00\\n");
    } else {
        for (i = 0; i < adet; i++) {
            printf("%.2f", filtre[i]);
            if (i < adet - 1) {
                printf(" ");
            }
        }
        printf("\\nAdet=%d\\nOrtalama=%.2f\\n", adet, toplam / adet);
    }

    return 0;
}
`,
      detailedExplanation:
        '`referans` değeri negatif girildiğinde (örneğin `-3.0`) `-1.5 > -3.0` doğru olsa bile `-1.5 > 0` koşulu sağlanmadığından filtrelenmemelidir. Bu nedenle iki koşulun `&&` ile birleştirilmesi kritik önem taşır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 4 (Tek boyutlu dizi filtreleme ve ikinci dizi)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['`referans` negatif bile girilse negatif veya sıfır ölçümleri pozitif şartı (`veri[i] > 0`) nedeniyle elemelisiniz.'],
      rubric: buildCodingRubric('exam-3-q4', {
        logic: 'Pozitiflik + referans üstü çift filtreleme ve ortalama mantığı.',
        variables: 'veri[8], filtre[8] float dizileri ile adet ve toplam değişkenleri.',
        controlFlow: '&& bağlaçlı if koşulu ve adet == 0 koruması.',
        testAccuracy: 'Negatif referans, sıfır eşleşme, eşit sınır ve tam eşleşme testleri.',
        outputFormat: 'Filtrelenen değerler, `Adet=%d` ve `Ortalama=%.2f` biçimi.',
      }),
      testCases: [
        {
          id: 'e3-q4-t1',
          name: 'Pozitif referanslı normal test',
          category: 'normal',
          input: '-4.5 2.0 0.0 5.5 -1.0 3.5 1.5 6.0 2.0\n',
          expectedOutput: '5.50 3.50 6.00\nAdet=3\nOrtalama=5.00',
          requiredNumbers: [5.5, 3.5, 6.0, 3, 5.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e3-q4-t2',
          name: 'Negatif referansta negatifler yine elenmeli',
          category: 'negative_zero',
          input: '-4.0 -1.0 0.0 2.0 -2.0 4.0 0.0 -3.0 -5.0\n',
          expectedOutput: '2.00 4.00\nAdet=2\nOrtalama=3.00',
          requiredNumbers: [2.0, 4.0, 2, 3.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e3-q4-t3',
          name: 'Tümü negatif veya sıfır (0 eşleşme)',
          category: 'equal_values',
          input: '0.0 0.0 -1.0 -2.0 0.0 -5.0 0.0 -0.5 -10.0\n',
          expectedOutput: 'Yok\nAdet=0\nOrtalama=0.00',
          requiredNumbers: [0, 0.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e3-q4-t4',
          name: 'Sınır eşit değerler hariç tutulmalı',
          category: 'boundary',
          input: '3.0 3.0 3.1 2.9 3.0 4.9 3.0 1.0 3.0\n',
          expectedOutput: '3.10 4.90\nAdet=2\nOrtalama=4.00',
          requiredNumbers: [3.1, 4.9, 2, 4.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e3-q4-t5',
          name: 'Tüm ölçümler pozitif ve referans üstü',
          category: 'edge',
          input: '1.0 2.0 3.0 4.0 5.0 6.0 7.0 8.0 0.5\n',
          expectedOutput: '1.00 2.00 3.00 4.00 5.00 6.00 7.00 8.00\nAdet=8\nOrtalama=4.50',
          requiredNumbers: [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 8, 4.5],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
      ],
    },
    {
      id: 'exam-3-q5',
      examId: 'exam-3',
      groupNumber: 5,
      subLabel: '5',
      type: 'c_coding',
      topic: 'Bütünleşik C Programlama (Paralel 1B Dizilerle Stok Güncelleme)',
      difficulty: 'Orta-Üst',
      points: 20,
      title: 'Soru 5 — Depo Stok Hareketleri ve Kritik Stok Raporu',
      prompt:
        'Bir depodaki **6 ürünün** başlangıç stok adetleri `stok[6]` dizisine, ardından aynı 6 ürünün gün içinde satılan adetleri `satilan[6]` dizisine okunacaktır:\n\n' +
        '1. Her ürün için `kalan[i] = stok[i] - satilan[i]` hesabını yapınız (eğer `satilan[i] > stok[i]` girilmişse `kalan[i] = 0` kabul ediniz).\n' +
        '2. Tüm ürünlerin kalan stoklarını sırayla yazdırınız.\n' +
        '3. Kalan stoğu **10\'un kesin altında** (`kalan[i] < 10`) olan kritik ürünlerin sayısını `Kritik=%d` ve tüm ürünlerdeki toplam kalan stok adedini `ToplamStok=%d` olarak yazdırınız.\n\n' +
        '**Örnek Girdi:** `25 14 8 50 12 10` (stoklar) ve `10 6 12 35 2 0` (satılanlar)\n' +
        '**Beklenen Çıktı:**\n`15 8 0 15 10 10`\n`Kritik=2`\n`ToplamStok=58`',
      starterCode: `#include <stdio.h>

int main(void) {
    int stok[6], satilan[6], kalan[6];
    int i, kritik = 0, toplamStok = 0;

    // 6 stok ve 6 satilan değerini okuyup kalanları hesaplayın

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int stok[6], satilan[6], kalan[6];
    int i, kritik = 0, toplamStok = 0;

    for (i = 0; i < 6; i++) {
        scanf("%d", &stok[i]);
    }
    for (i = 0; i < 6; i++) {
        scanf("%d", &satilan[i]);
    }

    for (i = 0; i < 6; i++) {
        kalan[i] = stok[i] - satilan[i];
        if (kalan[i] < 0) {
            kalan[i] = 0;
        }
        toplamStok += kalan[i];
        if (kalan[i] < 10) {
            kritik++;
        }
    }

    for (i = 0; i < 6; i++) {
        printf("%d", kalan[i]);
        if (i < 5) {
            printf(" ");
        }
    }
    printf("\\nKritik=%d\\nToplamStok=%d\\n", kritik, toplamStok);

    return 0;
}
`,
      detailedExplanation:
        'Satılan miktar başlangıç stoğundan büyük olduğunda stok eksiye düşemeyeceğinden `kalan[i] = 0` sınırlandırılması yapılır. `kalan[i] < 10` kontrolü ise tam `10` kalan ürünleri kritik saymaz.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Paralel tek boyutlu diziler, döngü ve koşullu analiz',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['Negatif kalan stok oluşursa `0` olarak sabitlemeyi ve ardından `toplamStok` ile `kritik` sayacını güncellemeyi unutmayın.'],
      rubric: buildCodingRubric('exam-3-q5', {
        logic: 'Kalan stok hesabı, eksiye düşmeme koruması ve kritik stok sayımı.',
        variables: 'stok[6], satilan[6], kalan[6] tek boyutlu dizileri.',
        controlFlow: 'Ayrı okuma/işleme döngüleri ve `< 0` ile `< 10` koşulları.',
        testAccuracy: 'Sınır 10, aşırı satış, sıfır stok ve kritik yok senaryolarını geçme.',
        outputFormat: '6 kalan değer, `Kritik=%d` ve `ToplamStok=%d` satırları.',
      }),
      testCases: [
        {
          id: 'e3-q5-t1',
          name: 'Normal ve aşırı satışlı stok güncelleme',
          category: 'normal',
          input: '25 14 8 50 12 10\n10 6 12 35 2 0\n',
          expectedOutput: '15 8 0 15 10 10\nKritik=2\nToplamStok=58',
          requiredNumbers: [15, 8, 0, 15, 10, 10, 2, 58],
          requiredKeywords: ['Kritik', 'ToplamStok'],
        },
        {
          id: 'e3-q5-t2',
          name: 'Tam sınır 10 kalan kritik sayılmaz',
          category: 'boundary',
          input: '10 10 10 10 10 10\n0 0 0 0 0 1\n',
          expectedOutput: '10 10 10 10 10 9\nKritik=1\nToplamStok=59',
          requiredNumbers: [10, 10, 10, 10, 10, 9, 1, 59],
          requiredKeywords: ['Kritik', 'ToplamStok'],
        },
        {
          id: 'e3-q5-t3',
          name: 'Tüm stoklar sıfırlanır',
          category: 'negative_zero',
          input: '5 5 5 5 5 5\n5 8 10 5 6 5\n',
          expectedOutput: '0 0 0 0 0 0\nKritik=6\nToplamStok=0',
          requiredNumbers: [0, 0, 0, 0, 0, 0, 6, 0],
          requiredKeywords: ['Kritik', 'ToplamStok'],
        },
        {
          id: 'e3-q5-t4',
          name: 'Eşit değerler ve sıfır kritik',
          category: 'equal_values',
          input: '30 30 30 30 30 30\n10 10 10 10 10 10\n',
          expectedOutput: '20 20 20 20 20 20\nKritik=0\nToplamStok=120',
          requiredNumbers: [20, 20, 20, 20, 20, 20, 0, 120],
          requiredKeywords: ['Kritik', 'ToplamStok'],
        },
        {
          id: 'e3-q5-t5',
          name: 'Hiç satış olmayan durum',
          category: 'edge',
          input: '9 10 11 0 100 9\n0 0 0 0 0 0\n',
          expectedOutput: '9 10 11 0 100 9\nKritik=3\nToplamStok=139',
          requiredNumbers: [9, 10, 11, 0, 100, 9, 3, 139],
          requiredKeywords: ['Kritik', 'ToplamStok'],
        },
      ],
    },
  ],
};
