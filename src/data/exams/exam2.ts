import type { ExamDefinition } from '../../shared/types.js';
import {
  buildAlgorithmFlowchartRubric,
  buildCodeOutputRubric,
  buildCodingRubric,
  buildMcqRubric,
} from './rubricTemplates.js';

export const exam2: ExamDefinition = {
  id: 'exam-2',
  code: 'ABM-101 / DENEME-02',
  title: 'Deneme 2 — Örüntü ve Akış Çeşitliliği',
  subtitle: 'switch-case, continue/break, palindrom akış diyagramı ve aralık dışı veri ayıklama',
  difficulty: 'Orta (Farklı Örüntüler)',
  defaultDurationMinutes: 60,
  totalPoints: 100,
  description:
    'Aynı müfredat kazanımlarını farklı soru örüntüleriyle (switch fall-through, ASCII karakter ilişkisi, aralık kontrolü, maksimum gün tespiti) ölçen özgün sınav.',
  pdfAlignmentNotes:
    'Kaynak sınavın 100 puanlık 5 grup şablonunu korur; soru senaryoları ve kontrol yapıları çeşitlendirilmiştir.',
  questions: [
    {
      id: 'exam-2-q1a-1',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1a-1',
      type: 'multiple_choice',
      topic: 'Değişken İsimlendirme Kuralları',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-1 — Geçerli Değişken Tanımlayıcıları',
      prompt: 'C dilinde aşağıdaki değişken isimlerinden hangisi geçerlidir?',
      options: [
        { id: 'a', text: '2_sayac' },
        { id: 'b', text: 'ortalama-not' },
        { id: 'c', text: '_toplam_puan2' },
        { id: 'd', text: 'int' },
        { id: 'e', text: 'ogrenci no' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: 'C dilinde değişken adları rakam ile başlayamaz (yalnızca harf veya alt çizgi `_` ile başlayabilir).',
        b: 'Tire (`-`) karakteri çıkarma operatörüdür; tanımlayıcı içinde kullanılamaz.',
        d: '`int` C dilinin ayrılmış anahtar sözcüğüdür (keyword), değişken adı olarak kullanılamaz.',
        e: 'Değişken isimlerinin içinde boşluk karakteri bulunamaz.',
      },
      referenceSolution: 'c) _toplam_puan2',
      detailedExplanation:
        'Tanımlayıcılar harf veya `_` ile başlamalı, yalnızca harf, rakam ve `_` içermeli ve anahtar sözcük olmamalıdır. `_toplam_puan2` tüm kurallara uygundur.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Değişkenler ve tanımlama kuralları',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['Rakamla başlayanlar, boşluk veya `-` içerenler ve C anahtar kelimeleri geçersizdir.'],
      rubric: buildMcqRubric('exam-2-q1a-1'),
    },
    {
      id: 'exam-2-q1a-2',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1a-2',
      type: 'multiple_choice',
      topic: 'char Veri Türü ve ASCII',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-2 — char ve ASCII Sayısal Değer İlişkisi',
      prompt:
        'ASCII tablosunda `\'A\'` karakterinin sayısal kodu 65 olduğuna göre `char ch = \'A\' + 3; printf("%c %d", ch, ch);` kodu ekrana ne yazar?',
      options: [
        { id: 'a', text: 'D 68' },
        { id: 'b', text: 'C 67' },
        { id: 'c', text: 'A3 68' },
        { id: 'd', text: '68 D' },
        { id: 'e', text: 'Derleme hatası verir' },
      ],
      correctOptionId: 'a',
      misconceptionMap: {
        b: '65 + 3 = 68 olur; 65 (A) üzerine 3 eklendiğinde B(66), C(67), D(68) elde edilir.',
        c: 'C dilinde `+` metin birleştirme yapmaz; karakterin ASCII tamsayı değeriyle aritmetik toplama yapar.',
        d: 'Format belirteç sırası önce `%c` (karakter: D), sonra `%d` (tamsayı: 68) şeklindedir.',
        e: '`char` C dilinde 1 baytlık tamsayı türü olduğundan `\'A\' + 3` tamamen geçerlidir.',
      },
      referenceSolution: 'a) D 68',
      detailedExplanation:
        '`\'A\'` ASCII 65 değerine sahiptir. `65 + 3 = 68` olur ve bu kod `\'D\'` karakterine karşılık gelir. `%c` karakteri, `%d` sayısal ASCII kodunu basar.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Veri türleri ve format belirteçleri',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['C dilinde `char` aslında küçük bir tamsayıdır; 65=A, 66=B, 67=C, 68=D.'],
      rubric: buildMcqRubric('exam-2-q1a-2'),
    },
    {
      id: 'exam-2-q1a-3',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1a-3',
      type: 'multiple_choice',
      topic: 'Operatör Önceliği',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-3 — Aritmetik Operatör Önceliği',
      prompt: '`int x = 4 + 15 % 4 * 2 - 1;` ifadesinin sonucunda `x` değeri kaç olur?',
      options: [
        { id: 'a', text: '9' },
        { id: 'b', text: '1' },
        { id: 'c', text: '3' },
        { id: 'd', text: '5' },
        { id: 'e', text: '11' },
      ],
      correctOptionId: 'a',
      misconceptionMap: {
        b: 'İşlemleri soldan sağa öncelik sırası olmadan (`(4+15)%4*2-1`) yapmışsınız.',
        c: '`15 % (4 * 2)` şeklinde `*` operatörüne `%` operatöründen daha yüksek öncelik vermişsiniz; oysa `%` ve `*` aynı önceliktedir ve soldan sağa işlenir.',
        d: 'Sonadaki `- 1` işlemini veya çarpım adımını yanlış hesaplamışsınız.',
        e: 'Sonda `- 1` yerine `+ 1` yapmışsınız.',
      },
      referenceSolution: 'a) 9',
      detailedExplanation:
        '`%` ve `*` aynı öncelik düzeyindedir ve soldan sağa değerlendirilir: önce `15 % 4 = 3`, sonra `3 * 2 = 6`, ardından `4 + 6 - 1 = 9`.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Operatör öncelikleri',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`*`, `/` ve `%` operatörleri eşit önceliktedir ve soldan sağa sırayla hesaplanır.'],
      rubric: buildMcqRubric('exam-2-q1a-3'),
    },
    {
      id: 'exam-2-q1a-4',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1a-4',
      type: 'multiple_choice',
      topic: 'switch-case Davranışı',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-4 — switch-case İçinde break Eksikliği',
      prompt: 'Aşağıdaki C kodunun ekran çıktısı nedir?',
      givenCode: `#include <stdio.h>
int main(void) {
    int secim = 2, puan = 10;
    switch (secim) {
        case 1: puan += 5;
        case 2: puan += 10;
        case 3: puan += 20; break;
        default: puan = 0;
    }
    printf("%d", puan);
    return 0;
}`,
      options: [
        { id: 'a', text: '20' },
        { id: 'b', text: '40' },
        { id: 'c', text: '0' },
        { id: 'd', text: '30' },
        { id: 'e', text: '45' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: '`case 2:` sonunda `break;` olmadığı için akışın `case 3:` satırına da düştüğünü (fall-through) gözden kaçırmışsınız.',
        c: '`case 3:` sonunda `break;` olduğu için `default:` bloğu çalışmaz.',
        d: 'Başlangıç değeri `puan = 10` üzerine `10 + 20` eklendiğinde `40` elde edilir, 30 değil.',
        e: '`case 1:` atlandığı için `+5` eklenmez.',
      },
      referenceSolution: 'b) 40',
      detailedExplanation:
        '`secim == 2` olduğundan program doğrudan `case 2:` etiketine atlar (`puan = 10 + 10 = 20`). `break` bulunmadığı için `case 3:` de çalışır (`puan = 20 + 20 = 40`), ardından `break;` ile `switch` sonlanır.',
      pdfCompetencyMatch: 'Müfredat kapsamı: switch-case kontrol yapısı',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`case 2` sonunda `break;` var mı? Yoksa altındaki `case` de çalışır.'],
      rubric: buildMcqRubric('exam-2-q1a-4'),
    },
    {
      id: 'exam-2-q1a-5',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1a-5',
      type: 'multiple_choice',
      topic: 'while Döngüsü İzleme',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-5 — while Döngüsü Adım Sayısı',
      prompt: 'Aşağıdaki kod parçasında `printf` satırı toplam kaç kez çalışır?',
      givenCode: `int n = 32;
while (n > 1) {
    printf("*");
    n = n / 2;
}`,
      options: [
        { id: 'a', text: '4' },
        { id: 'b', text: '5' },
        { id: 'c', text: '6' },
        { id: 'd', text: '16' },
        { id: 'e', text: 'Sonsuz kez' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'Bir adımı eksik saymışsınız: 32, 16, 8, 4, 2 değerlerinin her birinde döngü çalışır.',
        c: 'Koşul `n >= 1` değil `n > 1` olduğu için `n = 1` olduğunda döngüye girilmez.',
        d: 'Her adımda 2 çıkarılmıyor, 2\'ye bölünüyor.',
        e: 'Tamsayı bölmesi `n` değerini küçültüp 1\'e düşürdüğü için döngü mutlaka sonlanır.',
      },
      referenceSolution: 'b) 5',
      detailedExplanation:
        'Döngüye `n = 32, 16, 8, 4, 2` değerleriyle toplam 5 kez girilir. `2 / 2 = 1` olduğunda `1 > 1` yanlış olduğundan döngü biter.',
      pdfCompetencyMatch: 'Müfredat kapsamı: while döngüsü mantığı',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`n` değerinin aldığı sayıları sırayla yazın: 32 -> 16 -> 8 -> 4 -> 2 -> 1.'],
      rubric: buildMcqRubric('exam-2-q1a-5'),
    },
    {
      id: 'exam-2-q1b-1',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1b-1',
      type: 'code_output',
      topic: 'Bit Düzeyinde İşlemler ve Kısa Devre Mantığı',
      difficulty: 'Orta',
      points: 7.5,
      title: 'Soru 1b-1 — Bit Operatörleri ve Kısa Devre Değerlendirme',
      prompt: 'Aşağıdaki C programının ekran çıktısını birebir yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int x = 10, y = 6, z = 0;
    x |= 5;
    y <<= 1;
    printf("x=%d y=%d\\n", x, y);
    if (y > 10 && ++z) {
        x ^= 3;
    }
    printf("x=%d z=%d\\n", x, z);
    if (z == 1 || ++y > 20) {
        printf("A:%d-%d\\n", x, y);
    }
    return 0;
}`,
      expectedOutput: `x=15 y=12
x=12 z=1
A:12-12`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `x=15 y=12
x=12 z=1
A:12-12`,
      detailedExplanation:
        '1) `10 | 5 = 1010 | 0101 = 1111 = 15`. `6 << 1 = 12`.\n' +
        '2) `y > 10` doğru (`12 > 10`) olduğu için `++z` çalışır (`z=1`, doğru). Gövdede `15 ^ 3 = 1111 ^ 0011 = 1100 = 12`.\n' +
        '3) `z == 1` doğru olduğundan `||` operatörü kısa devre yapar ve `++y` çalıştırılmaz (`y` 12 kalır).',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (Bit operatörleri ve koşullu yan etki izleme)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['`||` operatörünün sol tarafı doğruysa sağ taraf hiç çalıştırılmaz (kısa devre).'],
      rubric: buildCodeOutputRubric('exam-2-q1b-1'),
    },
    {
      id: 'exam-2-q1b-2',
      examId: 'exam-2',
      groupNumber: 1,
      subLabel: '1b-2',
      type: 'code_output',
      topic: 'continue ve break Kontrol İfadeleri',
      difficulty: 'Orta',
      points: 7.5,
      title: 'Soru 1b-2 — continue ve break İçeren Döngü Çıktısı',
      prompt: 'Aşağıdaki C programının üreteceği ekran çıktısını yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int i, top = 0;
    for (i = 1; i <= 10; i++) {
        if (i % 3 == 0) {
            continue;
        }
        if (i == 8) {
            break;
        }
        top += i;
        printf("%d:%d\\n", i, top);
    }
    printf("Son=%d\\n", top);
    return 0;
}`,
      expectedOutput: `1:1
2:3
4:7
5:12
7:19
Son=19`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `1:1
2:3
4:7
5:12
7:19
Son=19`,
      detailedExplanation:
        '3 ve 6 değerleri `i % 3 == 0` olduğu için `continue` ile atlanır. 1, 2, 4, 5, 7 değerleri `top` üzerine eklenir ve yazdırılır. `i == 8` olduğunda `break` döngüyü tamamen sonlandırır.',
      pdfCompetencyMatch: 'Müfredat kapsamı: for döngüsü içinde continue ve break',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['`continue` yalnızca o adımı atlar; `break` döngüyü tamamen bitirir.'],
      rubric: buildCodeOutputRubric('exam-2-q1b-2'),
    },
    {
      id: 'exam-2-q2',
      examId: 'exam-2',
      groupNumber: 2,
      subLabel: '2',
      type: 'algorithm_flowchart',
      topic: 'Algoritma ve Akış Diyagramı (Sayı Tersleme ve Palindrom)',
      difficulty: 'Orta',
      points: 15,
      title: 'Soru 2 — Sayının Tersini Bulma ve Palindrom Kontrolü',
      prompt:
        'Dışarıdan girilen pozitif bir tamsayının basamaklarını ters çevirerek yeni sayıyı oluşturan ve sayının **palindrom** (tersi kendisine eşit, örn: 121, 4554) olup olmadığını ekrana yazdıran algoritmayı ve akış diyagramını oluşturunuz.',
      referenceSolution: `Adım 1: Başla
Adım 2: Pozitif sayi değerini oku.
Adım 3: orijinal = sayi, ters = 0 olarak ata.
Adım 4: Eğer sayi <= 0 ise Adım 8'e git.
Adım 5: basamak = sayi % 10
Adım 6: ters = ters * 10 + basamak
Adım 7: sayi = sayi / 10 yap ve Adım 4'e git.
Adım 8: Ters sayıyı (ters) ekrana yazdır.
Adım 9: Eğer ters == orijinal ise "Palindrom" yazdır, değilse "Palindrom Degil" yazdır.
Adım 10: Bitir`,
      detailedExplanation:
        'Özgün sayıyı `orijinal` değişkeninde saklamak zorunludur çünkü döngü sonunda `sayi` 0 olur. Her adımda `ters = ters * 10 + (sayi % 10)` formülüyle sayı basamak basamak tersten inşa edilir.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 2 (Sayısal algoritma ve akış diyagramı oluşturma)',
      evaluationMethod: 'Yapısal akış diyagramı graf kontrolü + EVREN/rubrik değerlendirmesi',
      hints: [
        'Döngü içinde `sayi` bölünerek 0 olacağı için baştaki değeri `orijinal = sayi` ile yedekleyin.',
        'Ters çevirme formülü: `ters = ters * 10 + (sayi % 10)`.',
      ],
      rubric: buildAlgorithmFlowchartRubric('exam-2-q2'),
      flowchartTask: {
        initialNodes: [
          { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
          { id: 'n2', kind: 'io', label: 'sayi değerini oku', x: 260, y: 100 },
        ],
        initialEdges: [{ id: 'e1', from: 'n1', to: 'n2', label: '' }],
        requiredConcepts: ['orijinal', 'ters', '% 10', '/ 10', 'palindrom'],
        expectedLoop: true,
        expectedDecisionCount: 2,
        referenceFlowchart: {
          nodes: [
            { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
            { id: 'n2', kind: 'io', label: 'sayi değerini oku', x: 260, y: 95 },
            { id: 'n3', kind: 'process', label: 'orijinal = sayi; ters = 0', x: 260, y: 170 },
            { id: 'n4', kind: 'decision', label: 'sayi > 0 ?', x: 260, y: 255 },
            { id: 'n5', kind: 'process', label: 'ters = ters * 10 + (sayi % 10); sayi = sayi / 10', x: 260, y: 365 },
            { id: 'n6', kind: 'decision', label: 'ters == orijinal ?', x: 60, y: 255 },
            { id: 'n7', kind: 'io', label: '"Palindrom" yazdır', x: 20, y: 365 },
            { id: 'n8', kind: 'io', label: '"Palindrom Degil" yazdır', x: 150, y: 365 },
            { id: 'n9', kind: 'end', label: 'Bitir', x: 80, y: 465 },
          ],
          edges: [
            { id: 'e1', from: 'n1', to: 'n2', label: '' },
            { id: 'e2', from: 'n2', to: 'n3', label: '' },
            { id: 'e3', from: 'n3', to: 'n4', label: '' },
            { id: 'e4', from: 'n4', to: 'n5', label: 'E' },
            { id: 'e5', from: 'n5', to: 'n4', label: '' },
            { id: 'e6', from: 'n4', to: 'n6', label: 'H' },
            { id: 'e7', from: 'n6', to: 'n7', label: 'E' },
            { id: 'e8', from: 'n6', to: 'n8', label: 'H' },
            { id: 'e9', from: 'n7', to: 'n9', label: '' },
            { id: 'e10', from: 'n8', to: 'n9', label: '' },
          ],
        },
      },
    },
    {
      id: 'exam-2-q3',
      examId: 'exam-2',
      groupNumber: 3,
      subLabel: '3',
      type: 'c_coding',
      topic: 'Senaryo Tabanlı C Programlama (Doğrulama + switch/if)',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 3 — Akıllı Otopark Operatör Girişi ve Ücret Hesaplama',
      prompt:
        'Bir otopark gişe otomasyonuna operatör kodu **101** ve şifre **9090** (her ikisi de tamsayı) doğru girilene kadar sistem tekrar giriş istemelidir.\n\n' +
        'Giriş başarılı olduktan sonra araç tipi (`1`: Otomobil, `2`: Minibüs, `3`: Kamyonet) ve kalınan saat (tamsayı) okunur. Ücret tarifesi şöyledir:\n' +
        '- Araç tipi `1` (Otomobil): Saat başı `30 TL`; ancak `5 saatten fazla` kalınırsa toplam ücret üzerinden **%10 indirim** uygulanır.\n' +
        '- Araç tipi `2` (Minibüs): Saat başı `45 TL`; `5 saatten fazla` kalınırsa toplam ücret üzerinden **%10 indirim** uygulanır.\n' +
        '- Araç tipi `3` (Kamyonet): Saat başı `60 TL`; indirim uygulanmaz.\n' +
        '- Geçersiz araç tipi girilirse ekrana `Gecersiz Tip` yazdırınız; geçerli ise `Ucret=%.2f` formatında yazdırınız.\n\n' +
        '**Örnek Girdi:** `101 9090  1 6` -> **Beklenen Çıktı:** `Ucret=162.00` (6 * 30 = 180, %10 indirim = 162.00)',
      starterCode: `#include <stdio.h>

int main(void) {
    int kod, sifre, tip, saat;
    float ucret = 0.0f;

    // 1. Operatör kodu (101) ve şifre (9090) doğrulama döngüsü
    // 2. Araç tipi ve saat okuma
    // 3. Kademeli ücret hesabı ve çıktı

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int kod, sifre, tip, saat;
    float ucret = 0.0f;

    do {
        if (scanf("%d %d", &kod, &sifre) != 2) {
            return 0;
        }
    } while (kod != 101 || sifre != 9090);

    if (scanf("%d %d", &tip, &saat) != 2) {
        return 0;
    }

    switch (tip) {
        case 1:
            ucret = saat * 30.0f;
            if (saat > 5) {
                ucret *= 0.90f;
            }
            printf("Ucret=%.2f\\n", ucret);
            break;
        case 2:
            ucret = saat * 45.0f;
            if (saat > 5) {
                ucret *= 0.90f;
            }
            printf("Ucret=%.2f\\n", ucret);
            break;
        case 3:
            ucret = saat * 60.0f;
            printf("Ucret=%.2f\\n", ucret);
            break;
        default:
            printf("Gecersiz Tip\\n");
            break;
    }

    return 0;
}
`,
      detailedExplanation:
        '`do-while` döngüsü `kod != 101 || sifre != 9090` koşuluyla her iki alan doğrulanana dek tekrarlar. Ardından `switch-case` ile araç türüne göre saatlik ücret çarpılır ve `tip 1` ile `tip 2` için `saat > 5` koşulunda `%10` indirim (`* 0.90f`) uygulanır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 3 (Senaryo bazlı doğrulama + koşullu hesaplama)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['5 saatten fazla ifadesi `saat > 5` anlamına gelir; tam 5 saatte indirim uygulanmaz.'],
      rubric: buildCodingRubric('exam-2-q3', {
        logic: 'Doğrulama, tarife seçimi, saat > 5 indirimi ve geçersiz tip kontrolü.',
        variables: 'kod, sifre, tip, saat (int) ve ucret (float) tanımlamaları.',
        controlFlow: 'do-while doğrulama ve switch/if-else dallanması.',
        testAccuracy: 'Hatalı giriş, sınır 5 saat, 6 saat indirim ve geçersiz tip testlerini geçme.',
        outputFormat: '`Ucret=%.2f` veya `Gecersiz Tip` çıktı biçimi.',
      }),
      testCases: [
        {
          id: 'e2-q3-t1',
          name: 'Otomobil sınır 5 saat (indirimsiz)',
          category: 'boundary',
          input: '101 9090\n1 5\n',
          expectedOutput: 'Ucret=150.00',
          requiredKeywords: ['Ucret'],
          requiredNumbers: [150.0],
        },
        {
          id: 'e2-q3-t2',
          name: 'Hatalı giriş sonrası Otomobil 6 saat (%10 indirim)',
          category: 'normal',
          input: '101 1234\n999 9090\n101 9090\n1 6\n',
          expectedOutput: 'Ucret=162.00',
          requiredKeywords: ['Ucret'],
          requiredNumbers: [162.0],
        },
        {
          id: 'e2-q3-t3',
          name: 'Minibüs 8 saat (%10 indirim)',
          category: 'normal',
          input: '101 9090\n2 8\n',
          expectedOutput: 'Ucret=324.00',
          requiredKeywords: ['Ucret'],
          requiredNumbers: [324.0],
        },
        {
          id: 'e2-q3-t4',
          name: 'Kamyonet 10 saat (indirimsiz)',
          category: 'edge',
          input: '101 9090\n3 10\n',
          expectedOutput: 'Ucret=600.00',
          requiredKeywords: ['Ucret'],
          requiredNumbers: [600.0],
        },
        {
          id: 'e2-q3-t5',
          name: 'Geçersiz araç tipi',
          category: 'negative_zero',
          input: '101 9090\n9 4\n',
          expectedOutput: 'Gecersiz Tip',
          requiredKeywords: ['Gecersiz Tip'],
        },
      ],
    },
    {
      id: 'exam-2-q4',
      examId: 'exam-2',
      groupNumber: 4,
      subLabel: '4',
      type: 'c_coding',
      topic: 'Tek Boyutlu Dizide Aralık Dışı Filtreleme',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 4 — Üretim Hattında Kusurlu Parça Ayıklama',
      prompt:
        'Bir üretim bandından çıkan **10 adet** parçanın gram cinsinden ağırlıkları (`int agirlik[10]`) klavyeden girilecektir. Ardından iki tamsayı olan `altSinir` ve `ustSinir` değerleri girilecektir.\n\n' +
        '1. `altSinir` ile `ustSinir` aralığının **dışında** kalan (`agirlik[i] < altSinir || agirlik[i] > ustSinir`) kusurlu parçaları `kusurlu[10]` adlı ikinci diziye aktarınız.\n' +
        '2. Kusurlu parçaların değerlerini sırayla yazdırınız.\n' +
        '3. Kusurlu parça sayısını `Adet=%d` ve ortalamasını `Ortalama=%.2f` biçiminde yazdırınız (kusurlu parça yoksa `Kusurlu Yok`, `Adet=0`, `Ortalama=0.00`).\n\n' +
        '**Örnek Girdi:** `98 100 105 92 101 112 95 99 103 89  95 105`\n' +
        '**Beklenen Çıktı:**\n`92 112 89`\n`Adet=3`\n`Ortalama=97.67`',
      starterCode: `#include <stdio.h>

int main(void) {
    int agirlik[10], kusurlu[10];
    int altSinir, ustSinir, i, adet = 0, toplam = 0;

    // 10 ağırlığı ve altSinir, ustSinir değerlerini okuyup filtreleyin

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int agirlik[10], kusurlu[10];
    int altSinir, ustSinir, i, adet = 0, toplam = 0;

    for (i = 0; i < 10; i++) {
        scanf("%d", &agirlik[i]);
    }
    scanf("%d %d", &altSinir, &ustSinir);

    for (i = 0; i < 10; i++) {
        if (agirlik[i] < altSinir || agirlik[i] > ustSinir) {
            kusurlu[adet] = agirlik[i];
            toplam += agirlik[i];
            adet++;
        }
    }

    if (adet == 0) {
        printf("Kusurlu Yok\\nAdet=0\\nOrtalama=0.00\\n");
    } else {
        for (i = 0; i < adet; i++) {
            printf("%d", kusurlu[i]);
            if (i < adet - 1) {
                printf(" ");
            }
        }
        printf("\\nAdet=%d\\nOrtalama=%.2f\\n", adet, (float)toplam / adet);
    }

    return 0;
}
`,
      detailedExplanation:
        'Aralık dışı koşulu `agirlik[i] < altSinir || agirlik[i] > ustSinir` şeklinde VEYA (`||`) ile kurulur (`&&` yazılırsa hiçbir sayı aynı anda hem küçük hem büyük olamayacağından hep yanlış olur!). Ortalamada `(float)toplam / adet` dönüşümü tamsayı bölmesini engeller.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 4 (Tek boyutlu dizi filtreleme, ikinci dizi, sayaç ve ortalama)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: [
        'Bir değerin aralığın dışında olması için `altSinir` değerinden küçük VEYA (`||`) `ustSinir` değerinden büyük olması gerekir.',
        '`toplam / adet` yazarsanız ikisi de `int` olduğu için kesirli kısım kaybolur; `(float)toplam / adet` kullanın.',
      ],
      rubric: buildCodingRubric('exam-2-q4', {
        logic: 'Aralık dışı filtreleme, ikinci diziye aktarma ve float ortalama hesabı.',
        variables: 'agirlik[10], kusurlu[10] dizileri ve sınır/sayaç/toplam değişkenleri.',
        controlFlow: '`||` bağlacı ile aralık dışı kontrolü ve adet==0 koruması.',
        testAccuracy: 'Sınır dahil/hariç, 0 kusurlu, tüm kusurlu ve eşit değer testlerini geçme.',
        outputFormat: 'Kusurlu elemanlar, `Adet=%d` ve `Ortalama=%.2f` formatı.',
      }),
      testCases: [
        {
          id: 'e2-q4-t1',
          name: 'Normal üretim verileri',
          category: 'normal',
          input: '98 100 105 92 101 112 95 99 103 89 95 105\n',
          expectedOutput: '92 112 89\nAdet=3\nOrtalama=97.67',
          requiredNumbers: [92, 112, 89, 3, 97.67],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e2-q4-t2',
          name: 'Tam sınır değerler geçerli kabul edilir',
          category: 'boundary',
          input: '50 60 50 60 55 49 61 50 60 52 50 60\n',
          expectedOutput: '49 61\nAdet=2\nOrtalama=55.00',
          requiredNumbers: [49, 61, 2, 55.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e2-q4-t3',
          name: 'Tüm parçalar standart içinde (0 kusurlu)',
          category: 'equal_values',
          input: '100 100 100 100 100 100 100 100 100 100 95 105\n',
          expectedOutput: 'Kusurlu Yok\nAdet=0\nOrtalama=0.00',
          requiredNumbers: [0, 0.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e2-q4-t4',
          name: 'Negatif ve sıfır değerler içeren sensör kalibrasyonu',
          category: 'negative_zero',
          input: '-10 0 5 -2 12 -6 3 4 -5 8 -5 5\n',
          expectedOutput: '-10 12 -6 8\nAdet=4\nOrtalama=1.00',
          requiredNumbers: [-10, 12, -6, 8, 4, 1.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
        {
          id: 'e2-q4-t5',
          name: 'Tüm parçalar kusurlu',
          category: 'edge',
          input: '10 20 30 40 50 150 160 170 180 190 90 110\n',
          expectedOutput: '10 20 30 40 50 150 160 170 180 190\nAdet=10\nOrtalama=100.00',
          requiredNumbers: [10, 20, 30, 40, 50, 150, 160, 170, 180, 190, 10, 100.0],
          requiredKeywords: ['Adet', 'Ortalama'],
        },
      ],
    },
    {
      id: 'exam-2-q5',
      examId: 'exam-2',
      groupNumber: 5,
      subLabel: '5',
      type: 'c_coding',
      topic: 'Bütünleşik C Programlama (Maksimum, Ortalama ve Sayım)',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 5 — Haftalık Mağaza Satış Performansı',
      prompt:
        'Bir mağazanın **7 günlük** (1. günden 7. güne) günlük satış tutarları tamsayı olarak `satis[7]` tek boyutlu dizisine girilecektir:\n\n' +
        '1. Haftalık toplam satışı `Toplam=%d` ve günlük ortalama satışı `Ortalama=%.2f` biçiminde hesaplayıp yazdırınız.\n' +
        '2. En yüksek satışın yapıldığı gün numarasını (1–7 arası, eşitlik durumunda ilk gün) ve o günün tutarını `EnYuksekGun=%d Tutar=%d` biçiminde yazdırınız.\n' +
        '3. Haftalık ortalamanın **kesin olarak üzerinde** (`satis[i] > ort`) satış yapılan gün sayısını `OrtUstuGun=%d` olarak yazdırınız.\n\n' +
        '**Örnek Girdi:** `100 250 180 300 120 200 250`\n' +
        '**Beklenen Çıktı:**\n`Toplam=1400`\n`Ortalama=200.00`\n`EnYuksekGun=4 Tutar=300`\n`OrtUstuGun=3`',
      starterCode: `#include <stdio.h>

int main(void) {
    int satis[7];
    int i, toplam = 0, maxDeger, maxGun = 1, ortUstu = 0;
    float ort;

    // 7 günlük satış verisini okuyup toplam, ortalama, en yüksek gün ve ortalama üstü gün sayısını bulun

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int satis[7];
    int i, toplam = 0, maxDeger, maxGun = 1, ortUstu = 0;
    float ort;

    for (i = 0; i < 7; i++) {
        scanf("%d", &satis[i]);
        toplam += satis[i];
    }

    ort = toplam / 7.0f;
    maxDeger = satis[0];
    maxGun = 1;

    for (i = 0; i < 7; i++) {
        if (satis[i] > maxDeger) {
            maxDeger = satis[i];
            maxGun = i + 1;
        }
        if (satis[i] > ort) {
            ortUstu++;
        }
    }

    printf("Toplam=%d\\nOrtalama=%.2f\\nEnYuksekGun=%d Tutar=%d\\nOrtUstuGun=%d\\n",
           toplam, ort, maxGun, maxDeger, ortUstu);

    return 0;
}
`,
      detailedExplanation:
        'En yüksek değeri bulurken `maxDeger = 0` yerine `maxDeger = satis[0]` atamak tüm değerlerin negatif veya 0 olduğu durumlarda bile doğru çalışmayı garanti eder. Ortalama önce hesaplandığı için ikinci döngüde hem maksimum gün hem ortalama üstü gün sayısı tek geçişte hesaplanabilir.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tek boyutlu dizilerde toplam, ortalama, maks ve koşullu sayım',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: [
        '`maxDeger` değişkenini 0 yerine dizinin ilk elemanı `satis[0]` ile başlatın.',
        'Gün numarası 1-tabanlı istendiğinden `maxGun = i + 1` olarak kaydedin.',
      ],
      rubric: buildCodingRubric('exam-2-q5', {
        logic: 'Toplam, float ortalama, maksimum gün/tutar ve ortalamadan büyük sayım mantığı.',
        variables: 'satis[7] dizisi, toplam, ort, maxDeger, maxGun ve ortUstu değişkenleri.',
        controlFlow: 'İki aşamalı döngü (önce ortalama hesabı, sonra karşılaştırma).',
        testAccuracy: 'Eşit değerler, büyük farklar, 0 değerler ve eşit maksimum testlerini geçme.',
        outputFormat: 'Toplam, Ortalama, EnYuksekGun/Tutar ve OrtUstuGun satırları.',
      }),
      testCases: [
        {
          id: 'e2-q5-t1',
          name: 'Normal 7 günlük satış',
          category: 'normal',
          input: '100 250 180 300 120 200 250\n',
          expectedOutput: 'Toplam=1400\nOrtalama=200.00\nEnYuksekGun=4 Tutar=300\nOrtUstuGun=3',
          requiredNumbers: [1400, 200.0, 4, 300, 3],
          requiredKeywords: ['Toplam', 'Ortalama', 'EnYuksekGun', 'OrtUstuGun'],
        },
        {
          id: 'e2-q5-t2',
          name: 'Tüm günler eşit satış (0 gün ort. üstü)',
          category: 'equal_values',
          input: '150 150 150 150 150 150 150\n',
          expectedOutput: 'Toplam=1050\nOrtalama=150.00\nEnYuksekGun=1 Tutar=150\nOrtUstuGun=0',
          requiredNumbers: [1050, 150.0, 1, 150, 0],
          requiredKeywords: ['Toplam', 'Ortalama', 'EnYuksekGun', 'OrtUstuGun'],
        },
        {
          id: 'e2-q5-t3',
          name: 'Tüm günler 0 satış',
          category: 'negative_zero',
          input: '0 0 0 0 0 0 0\n',
          expectedOutput: 'Toplam=0\nOrtalama=0.00\nEnYuksekGun=1 Tutar=0\nOrtUstuGun=0',
          requiredNumbers: [0, 0.0, 1, 0, 0],
          requiredKeywords: ['Toplam', 'Ortalama', 'EnYuksekGun', 'OrtUstuGun'],
        },
        {
          id: 'e2-q5-t4',
          name: 'Son günde en yüksek satış ve küsuratlı ortalama',
          category: 'boundary',
          input: '10 20 30 40 50 60 100\n',
          expectedOutput: 'Toplam=310\nOrtalama=44.29\nEnYuksekGun=7 Tutar=100\nOrtUstuGun=3',
          requiredNumbers: [310, 44.29, 7, 100, 3],
          requiredKeywords: ['Toplam', 'Ortalama', 'EnYuksekGun', 'OrtUstuGun'],
        },
        {
          id: 'e2-q5-t5',
          name: 'Eşit maksimum iki günde ilk gün seçilmeli',
          category: 'edge',
          input: '500 200 500 100 100 100 100\n',
          expectedOutput: 'Toplam=1600\nOrtalama=228.57\nEnYuksekGun=1 Tutar=500\nOrtUstuGun=2',
          requiredNumbers: [1600, 228.57, 1, 500, 2],
          requiredKeywords: ['Toplam', 'Ortalama', 'EnYuksekGun', 'OrtUstuGun'],
        },
      ],
    },
  ],
};
