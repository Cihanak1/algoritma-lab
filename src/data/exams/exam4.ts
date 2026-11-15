import type { ExamDefinition } from '../../shared/types.js';
import {
  buildAlgorithmFlowchartRubric,
  buildCodeOutputRubric,
  buildCodingRubric,
  buildMcqRubric,
} from './rubricTemplates.js';

export const exam4: ExamDefinition = {
  id: 'exam-4',
  code: 'ABM-101 / DENEME-04',
  title: 'Deneme 4 — Çeldirici ve Dikkat Sınavı',
  subtitle: 'Atama/karşılaştırma tuzakları, noktalı virgül, dangling else ve verimlilik analizi',
  difficulty: 'İleri-Orta (Güçlü Çeldiricili)',
  defaultDurationMinutes: 60,
  totalPoints: 100,
  description:
    'Kaynak sınavın soru tipini korurken C dilinde öğrencilerin en sık düştüğü dikkat tuzaklarını (if(x=0), for(...);, printf dönüş değeri, süslü parantezsiz else) ölçen yoğun çeldiricili sınav.',
  pdfAlignmentNotes:
    'Soru 1-b sol programı kaynak PDF\'deki operatör/dangling-else/\\t yapısının ISO C11 uyumlu güçlü bir uyarlamasıdır.',
  questions: [
    {
      id: 'exam-4-q1a-1',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1a-1',
      type: 'multiple_choice',
      topic: 'Koşullarda Atama vs Karşılaştırma',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-1 — if İçinde Tek Eşittir (=) Kullanımı',
      prompt: 'Aşağıdaki C kod parçasının ekran çıktısı nedir?',
      givenCode: `int x = 5;
if (x = 0) {
    printf("A");
} else {
    printf("B");
}
printf("%d", x);`,
      options: [
        { id: 'a', text: 'A0' },
        { id: 'b', text: 'B5' },
        { id: 'c', text: 'B0' },
        { id: 'd', text: 'A5' },
        { id: 'e', text: 'Derleme hatası verir' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: 'C dilinde `0` değeri mantıksal YANLIŞ (false) kabul edildiği için `if` değil `else` kolu çalışır.',
        b: '`x == 0` değil `x = 0` yazıldığı için `x` değişkeninin değeri 5\'ten 0\'a değiştirilmiştir.',
        d: 'Koşul ifadesi `0` ürettiği için `if` bloğuna girilmez ve `x` artık 0\'dır.',
        e: 'C dilinde `if (x = 0)` sözdizimsel olarak geçerlidir (uyarı verebilir ama derlenir).',
      },
      referenceSolution: 'c) B0',
      detailedExplanation:
        '`if (x = 0)` ifadesi önce `x` değişkenine `0` atar ve atama ifadesinin sonucu da `0` (false) olduğundan `else` koluna girerek `B` yazar, ardından `x` değeri `0` olarak basılır.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Atama vs ilişkisel operatörler',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`=` karşılaştırma değil atama operatörüdür; atadığı değeri koşul sonucu olarak döndürür.'],
      rubric: buildMcqRubric('exam-4-q1a-1'),
    },
    {
      id: 'exam-4-q1a-2',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1a-2',
      type: 'multiple_choice',
      topic: 'printf Fonksiyonunun Dönüş Değeri',
      difficulty: 'Orta-Üst',
      points: 2,
      title: 'Soru 1a-2 — İç İçe printf Çağrısı',
      prompt: '`printf("%d", printf("AB1"));` ifadesi ekrana ne yazdırır?',
      options: [
        { id: 'a', text: 'AB11' },
        { id: 'b', text: 'AB13' },
        { id: 'c', text: '3AB1' },
        { id: 'd', text: 'AB10' },
        { id: 'e', text: 'AB1' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: '`printf()` başarı durumunda 1 değil, ekrana yazdırdığı **karakter sayısını** döndürür (`"AB1"` 3 karakterdir).',
        c: 'Önce içteki `printf("AB1")` çalışarak `AB1` yazar, ardından dönen `3` değeri dıştaki `printf` ile yazılır.',
        d: '0 değil yazdırılan karakter sayısı (3) döner.',
        e: 'Dıştaki `printf("%d", ...)` da dönen tamsayıyı ekrana basar.',
      },
      referenceSolution: 'b) AB13',
      detailedExplanation:
        'C standart kütüphanesinde `printf` ekrana basılan toplam karakter sayısını `int` olarak döndürür. İçteki `printf("AB1")` ekrana `AB1` yazar ve `3` döndürür; dıştaki `printf` ise `3` sayısını basar.',
      pdfCompetencyMatch: 'Müfredat kapsamı: printf davranışı ve dönüş değeri',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['İçteki `printf` önce çalışır ve ekrana kaç karakter bastıysa o sayıyı geriye döndürür.'],
      rubric: buildMcqRubric('exam-4-q1a-2'),
    },
    {
      id: 'exam-4-q1a-3',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1a-3',
      type: 'multiple_choice',
      topic: 'Döngü Sonunda Noktalı Virgül',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-3 — Boş Döngü Gövdesi (;)',
      prompt: 'Aşağıdaki C program parçasının çıktısı nedir?',
      givenCode: `int i, s = 0;
for (i = 1; i <= 4; i++);
{
    s += i;
}
printf("%d", s);`,
      options: [
        { id: 'a', text: '10' },
        { id: 'b', text: '4' },
        { id: 'c', text: '5' },
        { id: 'd', text: '0' },
        { id: 'e', text: '14' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: '`for (...)` satırının sonundaki `;` işaretini gözden kaçırmışsınız; alttaki `{ s += i; }` bloğu döngüye dahil değildir.',
        b: 'Döngü bittiğinde `i` 4 değil, `i++` sonrası `5` değerinde kalır.',
        d: '`{ s += i; }` bloğu normal bir kod bloğu olarak bir kez çalışır.',
        e: 'Döngü gövdesi boş olduğu için 1..4 arası değerler toplanmaz.',
      },
      referenceSolution: 'c) 5',
      detailedExplanation:
        '`for (i = 1; i <= 4; i++);` satırındaki noktalı virgül boş bir döngü oluşturur. Döngü yalnızca `i` değerini 5\'e kadar artırıp biter. Ardından `{ s += i; }` bloğu bir kez çalışır ve `s = 5` olur.',
      pdfCompetencyMatch: 'Müfredat kapsamı: for döngüsü sözdizimi tuzakları',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`for (...)` parantezinin hemen sağındaki `;` karakterine dikkat edin!'],
      rubric: buildMcqRubric('exam-4-q1a-3'),
    },
    {
      id: 'exam-4-q1a-4',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1a-4',
      type: 'multiple_choice',
      topic: 'Negatif Sayılarda Mod (%)',
      difficulty: 'Orta-Üst',
      points: 2,
      title: 'Soru 1a-4 — C11 Standardında Negatif Mod İşlemi',
      prompt:
        'C99/C11 standardına göre `printf("%d %d", -14 % 4, 14 % -4);` ifadesi ekrana ne yazar?',
      options: [
        { id: 'a', text: '2 -2' },
        { id: 'b', text: '-2 2' },
        { id: 'c', text: '-2 -2' },
        { id: 'd', text: '2 2' },
        { id: 'e', text: '1 -1' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'C dilinde mod sonucunun işareti bölenin değil **bölünenin (sol operand)** işaretiyle aynıdır.',
        c: 'İkinci ifadede bölünen `+14` pozitif olduğu için kalan `+2` olur.',
        d: 'İlk ifadede bölünen `-14` negatif olduğundan kalan `-2` olur.',
        e: '14\'ün 4\'e bölümünden kalan 2\'dir, 1 değildir.',
      },
      referenceSolution: 'b) -2 2',
      detailedExplanation:
        'C11 standardında tamsayı bölmesi sıfıra doğru kesilir (`(a/b)*b + a%b == a`). Bu nedenle `a % b` işleminin işareti her zaman sol operand `a` ile aynıdır: `-14 % 4 = -2`, `14 % -4 = 2`.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Aritmetik operatörler ve mod davranışı',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['C99/C11\'de `a % b` sonucunun işareti daima `a` (sol sayı) ile aynıdır.'],
      rubric: buildMcqRubric('exam-4-q1a-4'),
    },
    {
      id: 'exam-4-q1a-5',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1a-5',
      type: 'multiple_choice',
      topic: 'Operatör Önceliği ve İlişkisellik',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-5 — Zincir Atama ve Mantıksal Atama',
      prompt: '`int a = 3, b = 4, c = 5; int k = (a < b < c);` ifadesinden sonra `k` değeri ne olur?',
      options: [
        { id: 'a', text: '1' },
        { id: 'b', text: '0' },
        { id: 'c', text: '5' },
        { id: 'd', text: '3' },
        { id: 'e', text: 'Derleme hatası verir' },
      ],
      correctOptionId: 'a',
      misconceptionMap: {
        b: '`a < b` (3 < 4) `1` üretir, ardından `1 < 5` de doğru olduğundan sonuç `1` olur.',
        c: 'İlişkisel karşılaştırma değeri döndürmez, mantıksal sonuç (`0` veya `1`) döndürür.',
        d: 'Matematikteki gibi zincir karşılaştırma yapılmaz; soldan sağa önce `a < b` hesaplanır.',
        e: 'C dilinde `a < b < c` tamamen geçerlidir ancak matematiksel aralık değil `(a < b) < c` anlamına gelir.',
      },
      referenceSolution: 'a) 1',
      detailedExplanation:
        'İlişkisel `<` operatörü soldan sağa çalışır: önce `3 < 4` karşılaştırması `1` (true) üretir, sonra `1 < 5` karşılaştırması da `1` (true) üretir. (Dikkat: `10 > 5 > 2` yazsaydık `(10 > 5) > 2` -> `1 > 2` -> `0` çıkardı!)',
      pdfCompetencyMatch: 'Müfredat kapsamı: İlişkisel operatörlerin birleşme yönü',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['C dilinde `a < b < c` ifadesi `(a < b) < c` biçiminde değerlendirilir.'],
      rubric: buildMcqRubric('exam-4-q1a-5'),
    },
    {
      id: 'exam-4-q1b-1',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1b-1',
      type: 'code_output',
      topic: 'Bileşik Atama, Bit İşlemleri ve Dangling Else',
      difficulty: 'Orta-Üst',
      points: 7.5,
      title: 'Soru 1b-1 — Dangling Else ve Satır Birleşimi',
      prompt: 'Aşağıdaki C programının ekran çıktısını boşluk ve sekme (`\\t`) karakterlerine dikkat ederek yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int a = 8, b = 3, c = 5;
    b *= 4;
    printf("a=%d b=%d c=%d\\n", a, b, c);
    c -= ++b;
    printf("a=%d b=%d c=%d\\n", a, b, c);
    a >>= 1;
    b &= c--;
    printf("a=%d", a);
    if (a > 10)
        if (b > 0)
            a += 2;
        else
            c++;
    printf("a=%d\\tb=%d\\nc=%d\\n", a, b, c);
    return 0;
}`,
      expectedOutput: `a=8 b=12 c=5
a=8 b=13 c=-8
a=4a=4\tb=8
c=-9`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `a=8 b=12 c=5
a=8 b=13 c=-8
a=4a=4\tb=8
c=-9`,
      detailedExplanation:
        '`else` bloğu dıştaki `if (a > 10)` ifadesine değil, en yakın içteki `if (b > 0)` ifadesine aittir! `a = 4 > 10` yanlış olduğu için içteki `if-else` bloğunun hiçbiri çalışmaz (`c` `-9` kalır). `b &= c--` adımında `13 & (-8) = 8` elde edilir.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (Sol programın C11-uyumlu güçlü varyasyonu)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: [
        'Süslü parantez yoksa `else` her zaman en yakın eşleşmemiş `if` ile bağlanır!',
        'İkili tabanda `13 = ...00001101`, `-8 = ...11111000` şeklindedir; bit düzeyinde VE (`&`) sonucu `...00001000 = 8` olur.',
      ],
      rubric: buildCodeOutputRubric('exam-4-q1b-1'),
    },
    {
      id: 'exam-4-q1b-2',
      examId: 'exam-4',
      groupNumber: 1,
      subLabel: '1b-2',
      type: 'code_output',
      topic: 'İç İçe Döngülerle Köşegen Deseni',
      difficulty: 'Orta',
      points: 7.5,
      title: 'Soru 1b-2 — İki Boyutlu Dizi Olmadan Köşegen Çıktısı',
      prompt: 'İç içe döngüler ve köşegen koşulu içeren aşağıdaki 4×4 ızgara C programının ekran çıktısını satır satır yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int i, j;
    for (i = 0; i < 4; i++) {
        for (j = 0; j < 4; j++) {
            if (i == j || i + j == 3) {
                printf("1");
            } else {
                printf("0");
            }
        }
        printf("\\n");
    }
    return 0;
}`,
      expectedOutput: `1001
0110
0110
1001`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `1001
0110
0110
1001`,
      detailedExplanation:
        '4×4 ızgarada `i == j` ana köşegeni, `i + j == 3` ise ters köşegeni temsil eder. Bu iki koşuldan biri sağlanınca `1`, aksi halde `0` yazdırılır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (İç içe döngü desen sorusu)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: ['Dizi kullanmadan yalnızca `i` ve `j` satır-sütun indisleriyle köşegen yazdırılmaktadır.'],
      rubric: buildCodeOutputRubric('exam-4-q1b-2'),
    },
    {
      id: 'exam-4-q2',
      examId: 'exam-4',
      groupNumber: 2,
      subLabel: '2',
      type: 'algorithm_flowchart',
      topic: 'Algoritma ve Akış Diyagramı (En Büyük Rakam ve Basamak Sayısı)',
      difficulty: 'Orta',
      points: 15,
      title: 'Soru 2 — En Büyük Rakam ve Basamak Sayısı Bulma',
      prompt:
        'Dışarıdan girilen tamsayının (negatif olabilir; 0 girilirse 1 basamaklı ve en büyük rakamı 0 kabul edilir) kaç basamaklı olduğunu ve içindeki en büyük rakamı bulup yazdıran algoritmayı ve akış diyagramını oluşturunuz.',
      referenceSolution: `Adım 1: Başla
Adım 2: sayi değerini oku.
Adım 3: Eğer sayi < 0 ise sayi = -sayi (mutlak değer al).
Adım 4: enBuyuk = 0, basamakSayisi = 0 olarak ata.
Adım 5: basamak = sayi % 10
Adım 6: Eğer basamak > enBuyuk ise enBuyuk = basamak
Adım 7: basamakSayisi = basamakSayisi + 1
Adım 8: sayi = sayi / 10
Adım 9: Eğer sayi > 0 ise Adım 5'e git.
Adım 10: basamakSayisi ve enBuyuk değerlerini yazdır.
Adım 11: Bitir`,
      detailedExplanation:
        'Sıfır girişinde 1 basamak elde edebilmek için son-kontrollü (`do-while` tipi) akış kurulur: önce işlem yapılır, döngü koşulu (`sayi > 0`) sonra sınanır. Kaynak PDF\'deki `sayi > 0` mutlak değer yazım hatasının aksine mutlak değer için `sayi < 0` kontrol edilir.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 2 (Basamak ayrıştırma ve mutlak değer kontrolünün düzeltilmiş sürümü)',
      evaluationMethod: 'Yapısal akış diyagramı graf kontrolü + EVREN/rubrik değerlendirmesi',
      hints: ['Negatif sayılar için `sayi < 0` ise `sayi = -sayi` yapmayı unutmayın; `0` için döngünün en az 1 kez çalışması gerekir.'],
      rubric: buildAlgorithmFlowchartRubric('exam-4-q2'),
      flowchartTask: {
        initialNodes: [
          { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
          { id: 'n2', kind: 'io', label: 'sayi değerini oku', x: 260, y: 100 },
        ],
        initialEdges: [{ id: 'e1', from: 'n1', to: 'n2', label: '' }],
        requiredConcepts: ['basamak', 'enBuyuk', '% 10', '/ 10', 'sayisi'],
        expectedLoop: true,
        expectedDecisionCount: 3,
        referenceFlowchart: {
          nodes: [
            { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
            { id: 'n2', kind: 'io', label: 'sayi değerini oku', x: 260, y: 90 },
            { id: 'n3', kind: 'decision', label: 'sayi < 0 ?', x: 260, y: 170 },
            { id: 'n4', kind: 'process', label: 'sayi = -sayi', x: 460, y: 170 },
            { id: 'n5', kind: 'process', label: 'enBuyuk=0; sayac=0', x: 260, y: 255 },
            { id: 'n6', kind: 'process', label: 'b = sayi % 10; sayac++; sayi /= 10', x: 260, y: 340 },
            { id: 'n7', kind: 'decision', label: 'b > enBuyuk ?', x: 260, y: 425 },
            { id: 'n8', kind: 'process', label: 'enBuyuk = b', x: 460, y: 425 },
            { id: 'n9', kind: 'decision', label: 'sayi > 0 ?', x: 260, y: 520 },
            { id: 'n10', kind: 'io', label: 'sayac ve enBuyuk yazdır', x: 60, y: 520 },
            { id: 'n11', kind: 'end', label: 'Bitir', x: 60, y: 605 },
          ],
          edges: [
            { id: 'e1', from: 'n1', to: 'n2', label: '' },
            { id: 'e2', from: 'n2', to: 'n3', label: '' },
            { id: 'e3', from: 'n3', to: 'n4', label: 'E' },
            { id: 'e4', from: 'n4', to: 'n5', label: '' },
            { id: 'e5', from: 'n3', to: 'n5', label: 'H' },
            { id: 'e6', from: 'n5', to: 'n6', label: '' },
            { id: 'e7', from: 'n6', to: 'n7', label: '' },
            { id: 'e8', from: 'n7', to: 'n8', label: 'E' },
            { id: 'e9', from: 'n8', to: 'n9', label: '' },
            { id: 'e10', from: 'n7', to: 'n9', label: 'H' },
            { id: 'e11', from: 'n9', to: 'n6', label: 'E' },
            { id: 'e12', from: 'n9', to: 'n10', label: 'H' },
            { id: 'e13', from: 'n10', to: 'n11', label: '' },
          ],
        },
      },
    },
    {
      id: 'exam-4-q3',
      examId: 'exam-4',
      groupNumber: 3,
      subLabel: '3',
      type: 'c_coding',
      topic: 'Senaryo Tabanlı C Programlama (Banka ATM İşlemi)',
      difficulty: 'Orta-Üst',
      points: 20,
      title: 'Soru 3 — Banka ATM Şifre Doğrulama ve Komisyonlu Çekim',
      prompt:
        'Bir ATM yazılımında müşteri numarası **4422** ve PIN **8811** (tamsayı) doğru girilene kadar döngü tekrar giriş istemelidir.\n\n' +
        'Giriş sonrası sırasıyla müşterinin `bakiye` (`float`) ve çekmek istediği `tutar` (`float`) bilgileri okunur:\n' +
        '- Eğer `tutar <= 0` ise ekrana `Gecersiz Tutar` yazdırınız.\n' +
        '- Eğer `tutar <= 1000` ise komisyon `0` TL\'dir (`toplamDusulecek = tutar`).\n' +
        '- Eğer `1000 < tutar <= 5000` ise tutarın **%2**\'si komisyon alınır (`toplamDusulecek = tutar * 1.02`).\n' +
        '- Eğer `tutar > 5000` ise tutarın **%4**\'ü komisyon alınır (`toplamDusulecek = tutar * 1.04`).\n' +
        '- Eğer `toplamDusulecek > bakiye` ise ekrana `Yetersiz Bakiye` yazdırınız; bakiye yeterliyse `Onaylandi Kalan=%.2f` biçiminde kalan bakiyeyi yazdırınız.\n\n' +
        '**Örnek Girdi:** `4422 8811  3000 2000` -> komisyon = %2 (40 TL), toplam = 2040, kalan = 960.00 -> `Onaylandi Kalan=960.00`',
      starterCode: `#include <stdio.h>

int main(void) {
    int musteriNo, pin;
    float bakiye, tutar, komisyon = 0.0f, toplamDusulecek;

    // 1. Müşteri no (4422) ve PIN (8811) doğrulama
    // 2. Bakiye, tutar okuma ve komisyon/bakiye kontrolü

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int musteriNo, pin;
    float bakiye, tutar, komisyon = 0.0f, toplamDusulecek;

    do {
        if (scanf("%d %d", &musteriNo, &pin) != 2) {
            return 0;
        }
    } while (musteriNo != 4422 || pin != 8811);

    if (scanf("%f %f", &bakiye, &tutar) != 2) {
        return 0;
    }

    if (tutar <= 0.0f) {
        printf("Gecersiz Tutar\\n");
        return 0;
    }

    if (tutar <= 1000.0f) {
        komisyon = 0.0f;
    } else if (tutar <= 5000.0f) {
        komisyon = tutar * 0.02f;
    } else {
        komisyon = tutar * 0.04f;
    }

    toplamDusulecek = tutar + komisyon;

    if (toplamDusulecek > bakiye) {
        printf("Yetersiz Bakiye\\n");
    } else {
        printf("Onaylandi Kalan=%.2f\\n", bakiye - toplamDusulecek);
    }

    return 0;
}
`,
      detailedExplanation:
        'Bakiye kontrolü yalnızca `tutar <= bakiye` üzerinden değil, komisyon eklendikten sonraki `tutar + komisyon <= bakiye` üzerinden yapılmalıdır; aksi halde bakiye komisyonu karşılamadığı halde işlem onaylanmış gibi görünür.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 3 (Kimlik doğrulama + kademeli koşullu karar)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['Önce komisyonu hesaplayıp `toplamDusulecek = tutar + komisyon` değerini bulun, sonra bakiye ile karşılaştırın.'],
      rubric: buildCodingRubric('exam-4-q3', {
        logic: 'ATM doğrulama, tutar geçerliliği, kademeli komisyon ve bakiye yetme kontrolü.',
        variables: 'musteriNo, pin (int) ile bakiye, tutar, komisyon (float) değişkenleri.',
        controlFlow: 'do-while ve iç içe/sıralı if-else if-else dalları.',
        testAccuracy: 'Sınır 1000/5000, komisyon sonrası yetersiz bakiye, <=0 tutar testleri.',
        outputFormat: '`Onaylandi Kalan=%.2f`, `Yetersiz Bakiye` veya `Gecersiz Tutar`.',
      }),
      testCases: [
        {
          id: 'e4-q3-t1',
          name: '1000 TL sınır (komisyonsuz)',
          category: 'boundary',
          input: '4422 8811\n1500 1000\n',
          expectedOutput: 'Onaylandi Kalan=500.00',
          requiredKeywords: ['Onaylandi', 'Kalan'],
          requiredNumbers: [500.0],
        },
        {
          id: 'e4-q3-t2',
          name: 'Hatalı giriş sonrası %2 komisyonlu onay',
          category: 'normal',
          input: '4422 1111\n4422 8811\n3000 2000\n',
          expectedOutput: 'Onaylandi Kalan=960.00',
          requiredKeywords: ['Onaylandi', 'Kalan'],
          requiredNumbers: [960.0],
        },
        {
          id: 'e4-q3-t3',
          name: 'Komisyon eklenince bakiyenin yetmemesi',
          category: 'edge',
          input: '4422 8811\n6000 6000\n',
          expectedOutput: 'Yetersiz Bakiye',
          requiredKeywords: ['Yetersiz Bakiye'],
        },
        {
          id: 'e4-q3-t4',
          name: 'Sıfır veya negatif tutar',
          category: 'negative_zero',
          input: '4422 8811\n1000 -250\n',
          expectedOutput: 'Gecersiz Tutar',
          requiredKeywords: ['Gecersiz Tutar'],
        },
        {
          id: 'e4-q3-t5',
          name: '5000 TL üstü (%4 komisyon) tam bakiye',
          category: 'boundary',
          input: '4422 8811\n6240 6000\n',
          expectedOutput: 'Onaylandi Kalan=0.00',
          requiredKeywords: ['Onaylandi', 'Kalan'],
          requiredNumbers: [0.0],
        },
      ],
    },
    {
      id: 'exam-4-q4',
      examId: 'exam-4',
      groupNumber: 4,
      subLabel: '4',
      type: 'c_coding',
      topic: 'Tek Boyutlu Dizilerde Eşit-Büyük (>=) Filtreleme',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 4 — Hava Kalitesi (PM2.5) Eşik Üstü Ölçüm Kaydı',
      prompt:
        '10 hava kalitesi istasyonundan ölçülen PM2.5 değerleri (`float pm[10]`) ve bir `esik` değeri girilecektir:\n\n' +
        '1. Eşik değerine **eşit veya büyük** (`pm[i] >= esik`) ölçümleri `tehlikeli[10]` adlı ikinci diziye aktarınız.\n' +
        '2. `tehlikeli` dizisindeki değerleri sırayla `%.2f` biçiminde yazdırınız.\n' +
        '3. Tehlikeli istasyon sayısını `Sayi=%d` ve bu ölçümlerin ortalamasını `Ortalama=%.2f` biçiminde yazdırınız (eşleşen yoksa `Temiz`, `Sayi=0`, `Ortalama=0.00`).\n\n' +
        '**Örnek Girdi:** `18.0 35.0 42.5 29.0 35.0 50.0 12.0 34.9 40.5 20.0  35.0`\n' +
        '**Beklenen Çıktı:**\n`35.00 42.50 35.00 50.00 40.50`\n`Sayi=5`\n`Ortalama=40.60`',
      starterCode: `#include <stdio.h>

int main(void) {
    float pm[10], tehlikeli[10];
    float esik, toplam = 0.0f;
    int i, sayi = 0;

    // 10 ölçümü ve eşiği okuyup >= karşılaştırması ile ikinci diziye aktarın

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    float pm[10], tehlikeli[10];
    float esik, toplam = 0.0f;
    int i, sayi = 0;

    for (i = 0; i < 10; i++) {
        scanf("%f", &pm[i]);
    }
    scanf("%f", &esik);

    for (i = 0; i < 10; i++) {
        if (pm[i] >= esik) {
            tehlikeli[sayi] = pm[i];
            toplam += pm[i];
            sayi++;
        }
    }

    if (sayi == 0) {
        printf("Temiz\\nSayi=0\\nOrtalama=0.00\\n");
    } else {
        for (i = 0; i < sayi; i++) {
            printf("%.2f", tehlikeli[i]);
            if (i < sayi - 1) {
                printf(" ");
            }
        }
        printf("\\nSayi=%d\\nOrtalama=%.2f\\n", sayi, toplam / sayi);
    }

    return 0;
}
`,
      detailedExplanation:
        'Bu soruda `>` değil **eşit veya büyük (`>=`)** şartı istenmiştir. Eşik değerin tam kendisine eşit değerler (`35.0 == 35.0`) de `tehlikeli` dizisine aktarılır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 4 (1B dizi filtreleme ve sınır dahil karşılaştırma)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['Soru metnindeki "eşit veya büyük" şartına dikkat edin: `>=` operatörü kullanılmalıdır.'],
      rubric: buildCodingRubric('exam-4-q4', {
        logic: '>= karşılaştırması, ikinci diziye aktarma ve ortalama hesabı.',
        variables: 'pm[10], tehlikeli[10] float dizileri, toplam ve sayi değişkeni.',
        controlFlow: 'for döngüleri ve sayi == 0 sıfıra bölme koruması.',
        testAccuracy: 'Sınır eşitliği, sıfır eşleşme, tüm eşleşme ve tümü eşit testleri.',
        outputFormat: 'Değerler, `Sayi=%d` ve `Ortalama=%.2f` formatı.',
      }),
      testCases: [
        {
          id: 'e4-q4-t1',
          name: 'Sınır değer (35.0) dahil normal ölçüm',
          category: 'normal',
          input: '18.0 35.0 42.5 29.0 35.0 50.0 12.0 34.9 40.5 20.0 35.0\n',
          expectedOutput: '35.00 42.50 35.00 50.00 40.50\nSayi=5\nOrtalama=40.60',
          requiredNumbers: [35.0, 42.5, 35.0, 50.0, 40.5, 5, 40.6],
          requiredKeywords: ['Sayi', 'Ortalama'],
        },
        {
          id: 'e4-q4-t2',
          name: 'Tüm değerler eşiğe eşit',
          category: 'equal_values',
          input: '25.0 25.0 25.0 25.0 25.0 25.0 25.0 25.0 25.0 25.0 25.0\n',
          expectedOutput: '25.00 25.00 25.00 25.00 25.00 25.00 25.00 25.00 25.00 25.00\nSayi=10\nOrtalama=25.00',
          requiredNumbers: [25.0, 25.0, 25.0, 25.0, 25.0, 25.0, 25.0, 25.0, 25.0, 25.0, 10, 25.0],
          requiredKeywords: ['Sayi', 'Ortalama'],
        },
        {
          id: 'e4-q4-t3',
          name: 'Hiçbir istasyon eşiği geçmez (0 eşleşme)',
          category: 'negative_zero',
          input: '0.0 5.0 10.0 12.0 8.5 9.0 11.0 0.0 3.0 14.9 15.0\n',
          expectedOutput: 'Temiz\nSayi=0\nOrtalama=0.00',
          requiredNumbers: [0, 0.0],
          requiredKeywords: ['Sayi', 'Ortalama'],
        },
        {
          id: 'e4-q4-t4',
          name: 'Ondalık hassas sınır testi',
          category: 'boundary',
          input: '9.99 10.00 10.01 9.50 10.00 8.00 7.00 6.00 5.00 4.00 10.00\n',
          expectedOutput: '10.00 10.01 10.00\nSayi=3\nOrtalama=10.00',
          requiredNumbers: [10.0, 10.01, 10.0, 3, 10.0],
          requiredKeywords: ['Sayi', 'Ortalama'],
        },
        {
          id: 'e4-q4-t5',
          name: 'Tek istasyon eşik üstü',
          category: 'edge',
          input: '1.0 2.0 3.0 4.0 5.0 6.0 7.0 8.0 9.0 100.0 50.0\n',
          expectedOutput: '100.00\nSayi=1\nOrtalama=100.00',
          requiredNumbers: [100.0, 1, 100.0],
          requiredKeywords: ['Sayi', 'Ortalama'],
        },
      ],
    },
    {
      id: 'exam-4-q5',
      examId: 'exam-4',
      groupNumber: 5,
      subLabel: '5',
      type: 'c_coding',
      topic: 'Bütünleşik C Programlama (Paralel 1B Dizilerde Oran/Yüzde)',
      difficulty: 'Orta-Üst',
      points: 20,
      title: 'Soru 5 — Fabrika Vardiya Üretim Verimliliği',
      prompt:
        'Bir fabrikadaki **5 işçinin** vardiya hedef üretim adetleri `hedef[5]` (pozitif tamsayı) ve gerçekleşen üretim adetleri `uretim[5]` (0 veya pozitif tamsayı) klavyeden okunacaktır:\n\n' +
        '1. Her işçinin verimlilik yüzdesini `verim[i] = (uretim[i] * 100.0f) / hedef[i]` formülüyle `float` diziye hesaplayınız.\n' +
        '2. 5 işçinin verimlilik yüzdelerini sırayla `%.2f` biçiminde yazdırınız.\n' +
        '3. Ortalama verimliliği `OrtVerim=%.2f` ve hedefi yakalayan veya aşan (`verim[i] >= 100.0`) işçi sayısını `Basarili=%d` olarak yazdırınız.\n\n' +
        '**Örnek Girdi:** `100 80 50 200 40` (hedef) ve `110 80 40 150 60` (üretim)\n' +
        '**Beklenen Çıktı:**\n`110.00 100.00 80.00 75.00 150.00`\n`OrtVerim=103.00`\n`Basarili=3`',
      starterCode: `#include <stdio.h>

int main(void) {
    int hedef[5], uretim[5];
    float verim[5], toplamVerim = 0.0f;
    int i, basarili = 0;

    // 5 hedef ve 5 uretim değerini okuyup verimlilik analizi yapın

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int hedef[5], uretim[5];
    float verim[5], toplamVerim = 0.0f;
    int i, basarili = 0;

    for (i = 0; i < 5; i++) {
        scanf("%d", &hedef[i]);
    }
    for (i = 0; i < 5; i++) {
        scanf("%d", &uretim[i]);
    }

    for (i = 0; i < 5; i++) {
        verim[i] = (uretim[i] * 100.0f) / hedef[i];
        toplamVerim += verim[i];
        if (verim[i] >= 100.0f) {
            basarili++;
        }
    }

    for (i = 0; i < 5; i++) {
        printf("%.2f", verim[i]);
        if (i < 4) {
            printf(" ");
        }
    }
    printf("\\nOrtVerim=%.2f\\nBasarili=%d\\n", toplamVerim / 5.0f, basarili);

    return 0;
}
`,
      detailedExplanation:
        'Burada en yaygın hata `(uretim[i] / hedef[i]) * 100` yazmaktır! İki `int` bölündüğünde örneğin `40 / 50 = 0` çıkar ve `0 * 100 = 0` olur. Önce `100.0f` ile çarpmak hem tamsayı bölmesini önler hem de sonucu `float` yapar.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tamsayı bölmesi tuzağı + paralel 1B diziler',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: ['`(uretim[i] / hedef[i]) * 100` yazarsanız tamsayı bölmesi yüzünden 100 altındaki tüm değerler 0 çıkar!'],
      rubric: buildCodingRubric('exam-4-q5', {
        logic: 'Tamsayı bölmesi hatasına düşmeden yüzde hesabı, ortalama ve sayım.',
        variables: 'hedef[5], uretim[5] (int) ve verim[5] (float) dizileri.',
        controlFlow: 'Okuma/hesaplama döngüleri ve >= 100.0 hedef yakalama koşulu.',
        testAccuracy: 'Sıfır üretim, tam %100 sınır, yüksek üretim ve kesirli yüzdeler.',
        outputFormat: '5 verimlilik değeri, `OrtVerim=%.2f` ve `Basarili=%d`.',
      }),
      testCases: [
        {
          id: 'e4-q5-t1',
          name: 'Normal vardiya verileri',
          category: 'normal',
          input: '100 80 50 200 40\n110 80 40 150 60\n',
          expectedOutput: '110.00 100.00 80.00 75.00 150.00\nOrtVerim=103.00\nBasarili=3',
          requiredNumbers: [110.0, 100.0, 80.0, 75.0, 150.0, 103.0, 3],
          requiredKeywords: ['OrtVerim', 'Basarili'],
        },
        {
          id: 'e4-q5-t2',
          name: 'Tam sınır %100 ve %99.00 karşılaştırması',
          category: 'boundary',
          input: '100 100 50 40 20\n100 99 50 39 20\n',
          expectedOutput: '100.00 99.00 100.00 97.50 100.00\nOrtVerim=99.30\nBasarili=3',
          requiredNumbers: [100.0, 99.0, 100.0, 97.5, 100.0, 99.3, 3],
          requiredKeywords: ['OrtVerim', 'Basarili'],
        },
        {
          id: 'e4-q5-t3',
          name: 'Sıfır üretim durumu',
          category: 'negative_zero',
          input: '50 60 70 80 90\n0 0 0 0 0\n',
          expectedOutput: '0.00 0.00 0.00 0.00 0.00\nOrtVerim=0.00\nBasarili=0',
          requiredNumbers: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0],
          requiredKeywords: ['OrtVerim', 'Basarili'],
        },
        {
          id: 'e4-q5-t4',
          name: 'Tüm işçiler hedefle eşit',
          category: 'equal_values',
          input: '25 25 25 25 25\n25 25 25 25 25\n',
          expectedOutput: '100.00 100.00 100.00 100.00 100.00\nOrtVerim=100.00\nBasarili=5',
          requiredNumbers: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 5],
          requiredKeywords: ['OrtVerim', 'Basarili'],
        },
        {
          id: 'e4-q5-t5',
          name: 'Kesirli yüzde sonuçları',
          category: 'edge',
          input: '30 60 70 90 120\n15 45 70 100 90\n',
          expectedOutput: '50.00 75.00 100.00 111.11 75.00\nOrtVerim=82.22\nBasarili=2',
          requiredNumbers: [50.0, 75.0, 100.0, 111.11, 75.0, 82.22, 2],
          requiredKeywords: ['OrtVerim', 'Basarili'],
        },
      ],
    },
  ],
};
