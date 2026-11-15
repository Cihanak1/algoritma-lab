import type { ExamDefinition } from '../../shared/types.js';
import {
  buildAlgorithmFlowchartRubric,
  buildCodeOutputRubric,
  buildCodingRubric,
  buildMcqRubric,
} from './rubricTemplates.js';

export const exam1: ExamDefinition = {
  id: 'exam-1',
  code: 'ABM-101 / DENEME-01',
  title: 'Deneme 1 — Temel Vize Standardı',
  subtitle: 'Kaynak sınava en yakın zorluk, temel operatörler, basamak algoritması ve 1B dizi filtreleme',
  difficulty: 'Orta (Orijinal Sınav Ayarı)',
  defaultDurationMinutes: 60,
  totalPoints: 100,
  description:
    'ABM 101 vize sınavının özgün soru sırasını, puan ağırlıklarını ve problem kurgusunu temel alan ilk tam deneme sınavı.',
  pdfAlignmentNotes:
    'Kaynak PDF Soru 1a, 1b, 2, 3 ve 4 ile birebir kazanım eşleşmesine sahiptir; kapsam dışı olan 2B dizi yerine paralel 1B diziler kullanılmıştır.',
  questions: [
    {
      id: 'exam-1-q1a-1',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1a-1',
      type: 'multiple_choice',
      topic: 'Temel C Kavramları ve Operatörler',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-1 — Mantıksal ve İlişkisel Operatörler',
      prompt:
        'C programlama dilinde iki koşulun aynı anda doğru olmasını denetlemek ve bir koşulun mantıksal tersini almak için sırasıyla hangi operatörler kullanılır?',
      options: [
        { id: 'a', text: '&& ve !' },
        { id: 'b', text: '& ve ~' },
        { id: 'c', text: '|| ve !=' },
        { id: 'd', text: '&& ve ~' },
        { id: 'e', text: '== ve !' },
      ],
      correctOptionId: 'a',
      misconceptionMap: {
        b: '& (bit düzeyinde VE) ve ~ (bit düzeyinde tümleme) mantıksal operatör değildir; tamsayıların bitleri üzerinde işlem yapar.',
        c: '|| mantıksal VEYA bağlacıdır (en az bir koşul doğruysa true üretir); != ise "eşit değildir" karşılaştırma operatörüdür.',
        d: '&& doğru mantıksal VE operatörüdür ancak ~ mantıksal DEĞİL değil, bit düzeyinde tersleme (bitwise NOT) operatörüdür.',
        e: '== iki değerin eşitliğini karşılaştırır; iki ayrı koşulu birbirine bağlamaz.',
      },
      referenceSolution: 'a) && ve !',
      detailedExplanation:
        'C dilinde mantıksal VE bağlacı `&&`, mantıksal DEĞİL operatörü ise `!` ile gösterilir. Bit düzeyindeki `&` ve `~` operatörleriyle karıştırılmamalıdır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-a.1 (Temel operatör bilgisi)',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: [
        'Bit düzeyindeki operatörler tek karakterlidir (&, |, ~); mantıksal bağlaçlar genellikle çift karakterli veya ünlem işaretlidir.',
      ],
      rubric: buildMcqRubric('exam-1-q1a-1'),
    },
    {
      id: 'exam-1-q1a-2',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1a-2',
      type: 'multiple_choice',
      topic: 'Kaçış Karakterleri (Escape Sequences)',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-2 — Yatay Sekme ve Satır Başı Kaçış Karakteri',
      prompt:
        'Aşağıdaki kaçış karakterlerinden hangisi imleci aynı satır içinde bir sonraki yatay sekme (tab) durağına kaydırır?',
      options: [
        { id: 'a', text: '\\n' },
        { id: 'b', text: '\\r' },
        { id: 'c', text: '\\t' },
        { id: 'd', text: '\\b' },
        { id: 'e', text: '\\v' },
      ],
      correctOptionId: 'c',
      misconceptionMap: {
        a: '\\n (newline) imleci bir alt satırın başına geçirir, yatay sekme bırakmaz.',
        b: '\\r (carriage return) imleci bulunduğu satırın en başına döndürür, sekme boşluğu eklemez.',
        d: '\\b (backspace) imleci bir karakter geri alır.',
        e: '\\v (vertical tab) dikey sekme karakteridir; yatay hizalama için kullanılmaz.',
      },
      referenceSolution: 'c) \\t',
      detailedExplanation:
        '`\\t` (horizontal tab) kaçış karakteri tablo veya sütun hizalaması için imleci bir sonraki sekme durağına taşır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-a.2 (Kaçış karakterleri)',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['Tab (sekme) kelimesinin baş harfini düşünün.'],
      rubric: buildMcqRubric('exam-1-q1a-2'),
    },
    {
      id: 'exam-1-q1a-3',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1a-3',
      type: 'multiple_choice',
      topic: 'Döngü İzleme',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-3 — for Döngüsü Toplam Değeri',
      prompt: 'Aşağıdaki C program parçasının ekran çıktısı nedir?',
      givenCode: `#include <stdio.h>
int main(void) {
    int toplam = 0;
    for (int i = 2; i <= 8; i += 3) {
        toplam += i;
    }
    printf("%d", toplam);
    return 0;
}`,
      options: [
        { id: 'a', text: '10' },
        { id: 'b', text: '15' },
        { id: 'c', text: '18' },
        { id: 'd', text: '7' },
        { id: 'e', text: '26' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: 'i=8 adımını atlamışsınız; koşul `i < 8` değil `i <= 8` olduğu için 8 değeri de toplama eklenir.',
        c: 'Adım artışını `i += 2` gibi izlemişsiniz; döngüde `i += 3` olduğu için değerler 2, 5, 8 olur.',
        d: 'Yalnızca ilk iki adımı (2 + 5 = 7) toplamışsınız; i=8 koşulu sağladığından döngü bir kez daha çalışır.',
        e: 'i=11 adımını da dahil etmişsiniz; 11 <= 8 yanlış olduğundan döngü i=8 sonrası sonlanır.',
      },
      referenceSolution: 'b) 15',
      detailedExplanation:
        'Döngü i=2 ile başlar (`toplam=2`), i=5 olur (`toplam=7`), i=8 olur (`8<=8` doğru, `toplam=15`). Sonraki adımda i=11 olur ve döngü biter.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-a.3 (for döngüsü çıktısı)',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`i` sırasıyla 2, 5, 8 ve 11 değerlerini alır; `i <= 8` koşulunu hangi değerlerin sağladığını kontrol edin.'],
      rubric: buildMcqRubric('exam-1-q1a-3'),
    },
    {
      id: 'exam-1-q1a-4',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1a-4',
      type: 'multiple_choice',
      topic: 'Format Belirteçleri ve Girdi/Çıktı',
      difficulty: 'Kolay',
      points: 2,
      title: 'Soru 1a-4 — scanf ile double ve float Okuma',
      prompt:
        'C dilinde `float x;` ve `double y;` değişkenlerine `scanf()` ile klavyeden değer okumak için doğru format dizisi hangisidir?',
      options: [
        { id: 'a', text: 'scanf("%f %f", &x, &y);' },
        { id: 'b', text: 'scanf("%lf %lf", &x, &y);' },
        { id: 'c', text: 'scanf("%d %lf", &x, &y);' },
        { id: 'd', text: 'scanf("%f %lf", &x, &y);' },
        { id: 'e', text: 'scanf("%f %ld", &x, &y);' },
      ],
      correctOptionId: 'd',
      misconceptionMap: {
        a: 'scanf() içinde `%f` yalnızca `float *` içindir; `double *` için `%lf` yazılmazsa bellek boyut uyumsuzluğu oluşur.',
        b: '`%lf` `double *` içindir; `float` değişkeni `%lf` ile okumak belleğe 8 bayt yazarak taşmaya yol açar.',
        c: '`%d` tamsayı (`int *`) belirtecidir; `float` okumak için kullanılamaz.',
        e: '`%ld` `long int` içindir, ondalıklı `double` için `%lf` kullanılmalıdır.',
      },
      referenceSolution: 'd) scanf("%f %lf", &x, &y);',
      detailedExplanation:
        '`scanf()` fonksiyonunda `float` için `%f`, `double` için `%lf` kullanılır. (`printf()` içinde ise float otomatik olarak double\'a yükseltildiği için ikisinde de `%f` çalışabilir, ancak `scanf` adres boyutunu bilmek zorundadır.)',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-a.4 (scanf format belirteçleri)',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['`scanf` içinde `float` (4 bayt) ve `double` (8 bayt) adres boyutları farklı olduğundan ayrı belirteçler gerekir.'],
      rubric: buildMcqRubric('exam-1-q1a-4'),
    },
    {
      id: 'exam-1-q1a-5',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1a-5',
      type: 'multiple_choice',
      topic: 'Tamsayı Bölmesi ve Tür Dönüşümü',
      difficulty: 'Orta',
      points: 2,
      title: 'Soru 1a-5 — Tamsayı Bölmesi ve Mod Operatörü',
      prompt:
        '`int a = 17, b = 5;` tanımlamasına göre `float sonuc = a / b + a % b;` ifadesi sonucunda `sonuc` değişkeninin değeri ne olur?',
      options: [
        { id: 'a', text: '5.4' },
        { id: 'b', text: '5.0' },
        { id: 'c', text: '5.2' },
        { id: 'd', text: '3.4' },
        { id: 'e', text: '6.0' },
      ],
      correctOptionId: 'b',
      misconceptionMap: {
        a: '`a / b` ifadesinin iki `int` arasında yapıldığını gözden kaçırmışsınız; C dilinde tamsayı bölmesi ondalık kısmı atar (`17 / 5 = 3`, `3.4` değil).',
        c: 'Bölüm ve kalan değerlerini ondalıklı birleştirmişsiniz; `+` toplama operatörüdür.',
        d: 'Yalnızca `17.0 / 5 = 3.4` gibi düşünmüşsünüz; `+ a % b` (+ 2) kısmını eklememişsiniz.',
        e: 'Yukarı yuvarlama yapılmaz; `17 / 5 = 3` ve `17 % 5 = 2` olduğundan toplam `5.0` olur.',
      },
      referenceSolution: 'b) 5.0',
      detailedExplanation:
        'Atamanın sağ tarafındaki `a / b` iki `int` operand ile yapıldığı için tamsayı bölmesidir (`17 / 5 = 3`). `17 % 5 = 2` kalanını verir. `3 + 2 = 5` değeri `float` değişkene atanınca `5.0` olur.',
      pdfCompetencyMatch: 'Müfredat kapsamı: Tamsayı bölmesi ve tür dönüşümü',
      evaluationMethod: 'Deterministik çoktan seçmeli kontrol',
      hints: ['C dilinde tür dönüşümü atamadan önce sağ taraftaki `int / int` işleminde gerçekleşmez!'],
      rubric: buildMcqRubric('exam-1-q1a-5'),
    },
    {
      id: 'exam-1-q1b-1',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1b-1',
      type: 'code_output',
      topic: 'Operatörler, Bit İşlemleri ve Koşullu İfadeler',
      difficulty: 'Orta',
      points: 7.5,
      title: 'Soru 1b-1 — Bileşik Atama ve Koşullu Akış Çıktısı',
      prompt:
        'Aşağıdaki C programının üreteceği ekran çıktısını, boşluk ve yeni satırlara dikkat ederek aynen yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int a = 6, b = 5, c = 9;
    b ^= 3;
    printf("a=%d b=%d c=%d\\n", a, b, c);
    c -= ++b;
    --c;
    printf("a=%d b=%d c=%d\\n", a, b, c);
    a >>= 1;
    b &= c--;
    printf("a=%d", a);
    if (a > 2)
        if (b <= 0)
            a += 4;
        else
            c--;
    printf("a=%d\\tb=%d\\nc=%d\\n", a, b, c);
    return 0;
}`,
      expectedOutput: `a=6 b=6 c=9
a=6 b=7 c=1
a=3a=3\tb=1
c=-1`,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `a=6 b=6 c=9
a=6 b=7 c=1
a=3a=3\tb=1
c=-1`,
      detailedExplanation:
        '1) `b ^= 3`: `5 ^ 3 = 0101 ^ 0011 = 0110 = 6`. İlk satır: `a=6 b=6 c=9`.\n' +
        '2) `c -= ++b`: önce `b` 7 olur, ardından `c = 9 - 7 = 2`. Sonra `--c` ile `c = 1`. İkinci satır: `a=6 b=7 c=1`.\n' +
        '3) `a >>= 1`: `6 >> 1 = 3`. `b &= c--`: `b = 7 & 1 = 1` ve ardından `c` 0 olur. `printf("a=%d", a);` sonuna yeni satır koymadığı için `a=3` yazılır.\n' +
        '4) `if (a > 2)` doğru (3 > 2), içteki `if (b <= 0)` yanlış (1 <= 0 yanlış), bu nedenle en yakın `if` ile eşleşen `else c--;` çalışır ve `c` -1 olur. Sonuçta 3. satır `a=3a=3\\tb=1`, 4. satır `c=-1` olur.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (Sol program: bit işlemleri, ++/--, dangling else, \\t)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: [
        '5 sayısı ikilik tabanda 0101, 3 sayısı 0011 şeklindedir. XOR (^) aynı bitleri 0, farklı bitleri 1 yapar.',
        '`printf("a=%d", a);` sonunda `\\n` olmadığına dikkat edin; sonraki `printf` hemen bitişiğinden devam eder.',
      ],
      rubric: buildCodeOutputRubric('exam-1-q1b-1'),
    },
    {
      id: 'exam-1-q1b-2',
      examId: 'exam-1',
      groupNumber: 1,
      subLabel: '1b-2',
      type: 'code_output',
      topic: 'İç İçe Döngüler',
      difficulty: 'Orta',
      points: 7.5,
      title: 'Soru 1b-2 — İç İçe for Döngüsü ile Sayı Üçgeni',
      prompt:
        'Aşağıdaki C programının üreteceği ekran çıktısını satır satır yazınız.',
      givenCode: `#include <stdio.h>
int main(void) {
    int i, j;
    for (i = 1; i <= 4; i++) {
        for (j = 1; j <= i; j++) {
            printf("%d ", i * j);
        }
        printf("\\n");
    }
    return 0;
}`,
      expectedOutput: `1 
2 4 
3 6 9 
4 8 12 16 `,
      outputTolerance: {
        ignoreTrailingWhitespace: true,
        collapseInternalSpaces: false,
      },
      referenceSolution: `1
2 4
3 6 9
4 8 12 16`,
      detailedExplanation:
        'Dış döngü `i` değerini 1\'den 4\'e kadar artırır. Her satırda iç döngü `j=1..i` arasında çalışarak `i * j` değerini boşlukla yazdırır, ardından `\\n` ile alt satıra geçer.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 1-b (Sağ program: iç içe döngü çıktı deseni)',
      evaluationMethod: 'Gerçek GCC çıktısıyla doğrulanmış deterministik satır karşılaştırması',
      hints: [
        '1. satırda 1 sayı, 2. satırda 2 sayı, 3. satırda 3 sayı, 4. satırda 4 sayı basılır.',
      ],
      rubric: buildCodeOutputRubric('exam-1-q1b-2'),
    },
    {
      id: 'exam-1-q2',
      examId: 'exam-1',
      groupNumber: 2,
      subLabel: '2',
      type: 'algorithm_flowchart',
      topic: 'Algoritma ve Akış Diyagramı (Basamak İşlemleri)',
      difficulty: 'Orta',
      points: 15,
      title: 'Soru 2 — Çift Basamak Sayısı ve Rakamlar Toplamı',
      prompt:
        'Dışarıdan girilen pozitif bir tamsayının basamaklarındaki rakamların toplamını ve kaç tane çift rakam içerdiğini bulup ekrana yazdıran algoritmayı adım adım yazınız ve akış diyagramını oluşturunuz.',
      referenceSolution: `Adım 1: Başla
Adım 2: Kullanıcının girdiği pozitif tamsayıyı (sayi) oku.
Adım 3: toplam = 0, ciftSayac = 0, basamak = 0 başlangıç değerlerini ata.
Adım 4: Eğer sayi <= 0 ise Adım 9'a git.
Adım 5: basamak = sayi % 10
Adım 6: toplam = toplam + basamak
Adım 7: Eğer basamak % 2 == 0 ise ciftSayac = ciftSayac + 1
Adım 8: sayi = sayi / 10 yap ve Adım 4'e git.
Adım 9: toplam ve ciftSayac değerlerini ekrana yazdır.
Adım 10: Bitir`,
      detailedExplanation:
        'Bir sayının en sağdaki basamağı `sayi % 10` ile alınır, `sayi / 10` tamsayı bölmesiyle sağdaki basamak atılır. Alınan her basamak `toplam` değişkenine eklenir; ayrıca `basamak % 2 == 0` koşuluyla çift olup olmadığı kontrol edilip `ciftSayac` artırılır.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 2 (Basamak ayrıştırma algoritması ve akış diyagramı)',
      evaluationMethod: 'Yapısal akış diyagramı graf kontrolü + EVREN/rubrik değerlendirmesi',
      hints: [
        'Birler basamağını elde etmek için `sayi % 10`, birler basamağını silmek için `sayi / 10` işlemini kullanın.',
        'Bir rakamın çift olup olmadığını anlamak için `basamak % 2 == 0` karar düğümünü döngü içine ekleyin.',
      ],
      rubric: buildAlgorithmFlowchartRubric('exam-1-q2'),
      flowchartTask: {
        initialNodes: [
          { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 24 },
          { id: 'n2', kind: 'io', label: 'sayi değerini oku', x: 260, y: 108 },
          { id: 'n3', kind: 'process', label: 'toplam = 0, ciftSayac = 0', x: 260, y: 196 },
        ],
        initialEdges: [
          { id: 'e1', from: 'n1', to: 'n2', label: '' },
          { id: 'e2', from: 'n2', to: 'n3', label: '' },
        ],
        requiredConcepts: ['basamak', '% 10', '/ 10', 'toplam', 'cift', '% 2'],
        expectedLoop: true,
        expectedDecisionCount: 2,
        referenceFlowchart: {
          nodes: [
            { id: 'n1', kind: 'start', label: 'Başla', x: 260, y: 20 },
            { id: 'n2', kind: 'io', label: 'sayi değerini oku', x: 260, y: 95 },
            { id: 'n3', kind: 'process', label: 'toplam=0, ciftSayac=0', x: 260, y: 170 },
            { id: 'n4', kind: 'decision', label: 'sayi > 0 ?', x: 260, y: 255 },
            { id: 'n5', kind: 'process', label: 'basamak = sayi % 10; toplam += basamak', x: 260, y: 355 },
            { id: 'n6', kind: 'decision', label: 'basamak % 2 == 0 ?', x: 260, y: 445 },
            { id: 'n7', kind: 'process', label: 'ciftSayac = ciftSayac + 1', x: 460, y: 445 },
            { id: 'n8', kind: 'process', label: 'sayi = sayi / 10', x: 260, y: 545 },
            { id: 'n9', kind: 'io', label: 'toplam, ciftSayac yazdır', x: 60, y: 255 },
            { id: 'n10', kind: 'end', label: 'Bitir', x: 60, y: 355 },
          ],
          edges: [
            { id: 'e1', from: 'n1', to: 'n2', label: '' },
            { id: 'e2', from: 'n2', to: 'n3', label: '' },
            { id: 'e3', from: 'n3', to: 'n4', label: '' },
            { id: 'e4', from: 'n4', to: 'n5', label: 'E' },
            { id: 'e5', from: 'n4', to: 'n9', label: 'H' },
            { id: 'e6', from: 'n5', to: 'n6', label: '' },
            { id: 'e7', from: 'n6', to: 'n7', label: 'E' },
            { id: 'e8', from: 'n7', to: 'n8', label: '' },
            { id: 'e9', from: 'n6', to: 'n8', label: 'H' },
            { id: 'e10', from: 'n8', to: 'n4', label: '' },
            { id: 'e11', from: 'n9', to: 'n10', label: '' },
          ],
        },
      },
    },
    {
      id: 'exam-1-q3',
      examId: 'exam-1',
      groupNumber: 3,
      subLabel: '3',
      type: 'c_coding',
      topic: 'Senaryo Tabanlı C Programlama (do-while ve if-else if)',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 3 — Soğuk Hava Deposu Giriş ve Hacim Sınıflandırma',
      prompt:
        'Bir soğuk hava deposu otomasyonuna görevli sicil numarası ve PIN kodu ile giriş yapılmaktadır. Sistemin doğru sicil numarası **1453**, doğru PIN kodu **2024** olup her ikisi de tamsayıdır. Görevli her iki bilgiyi de doğru girene kadar sistem tekrar sicil ve PIN istemeye devam etmelidir.\n\n' +
        'Giriş başarılı olduktan sonra program görevliden tamsayı olarak kutunun **en, boy ve yükseklik** değerlerini okuyacak ve `hacim = en * boy * yukseklik` formülüyle kutu hacmini hesaplayacaktır.\n' +
        '- `hacim <= 15` ise ekrana `Bolge 1`\n' +
        '- `15 < hacim <= 40` ise ekrana `Bolge 2`\n' +
        '- `40 < hacim <= 75` ise ekrana `Bolge 3`\n' +
        '- `hacim > 75` ise ekrana `Bolge 4`\n' +
        'yazdırınız.\n\n' +
        '**Örnek Girdi:** `1453 2024 2 3 5` -> **Beklenen Çıktı:** `Bolge 2` (hacim = 30)',
      starterCode: `#include <stdio.h>

int main(void) {
    int sicil, pin;
    int en, boy, yukseklik, hacim;

    // 1. do-while ile sicil (1453) ve pin (2024) doğrulaması yapın

    // 2. en, boy, yukseklik okuyup hacim hesaplayın

    // 3. Uygun bölgeyi ekrana yazdırın

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int sicil, pin;
    int en, boy, yukseklik, hacim;

    do {
        if (scanf("%d %d", &sicil, &pin) != 2) {
            return 0;
        }
    } while (sicil != 1453 || pin != 2024);

    if (scanf("%d %d %d", &en, &boy, &yukseklik) != 3) {
        return 0;
    }

    hacim = en * boy * yukseklik;

    if (hacim <= 15) {
        printf("Bolge 1\\n");
    } else if (hacim <= 40) {
        printf("Bolge 2\\n");
    } else if (hacim <= 75) {
        printf("Bolge 3\\n");
    } else {
        printf("Bolge 4\\n");
    }

    return 0;
}
`,
      detailedExplanation:
        'Doğrulama adımında `do-while` döngüsü kullanılır ve koşul `sicil != 1453 || pin != 2024` olmalıdır (ikisi de doğru olduğunda döngü biter; `&&` yazılırsa yalnızca biri doğruyken döngüden çıkma hatası oluşur). Hacim hesaplandıktan sonra artan sıralı `else if` merdiveni aralıkların çakışmasını önler.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 3 (Kargo otomasyonu: giriş doğrulama + hacim/desi hesabı + 4 bölge)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + 5 kalem rubrik + EVREN incelemesi',
      hints: [
        'Sicil VEYA PIN yanlış olduğu sürece döngü devam etmelidir: `while (sicil != 1453 || pin != 2024)`.',
        '`else if` yapısında önceki koşul zaten elendiği için `else if (hacim <= 40)` yazmanız yeterlidir.',
      ],
      rubric: buildCodingRubric('exam-1-q3', {
        logic: 'Kimlik doğrulama ardından hacim hesaplama ve bölge belirleme akışını kurma.',
        variables: 'sicil, pin, en, boy, yukseklik ve hacim için uygun int değişkenler tanımlama.',
        controlFlow: 'do-while döngüsünde `||` bağlacı ve 4 dallı `if / else if / else` merdivenini doğru yazma.',
        testAccuracy: 'Hatalı giriş tekrarları ve sınır değerler (15, 40, 75) dahil tüm testlerden geçme.',
        outputFormat: 'İstenen `Bolge 1`..`Bolge 4` çıktısını net biçimde yazdırma.',
      }),
      testCases: [
        {
          id: 'e1-q3-t1',
          name: 'İlk girişte doğru + Bölge 1 sınır (hacim = 15)',
          category: 'boundary',
          input: '1453 2024\n1 3 5\n',
          expectedOutput: 'Bolge 1',
          requiredKeywords: ['Bolge 1'],
          requiredNumbers: [1],
        },
        {
          id: 'e1-q3-t2',
          name: 'Önce hatalı PIN sonra doğru giriş + Bölge 2 (hacim = 30)',
          category: 'normal',
          input: '1453 1111\n1453 2024\n2 3 5\n',
          expectedOutput: 'Bolge 2',
          requiredKeywords: ['Bolge 2'],
          requiredNumbers: [2],
        },
        {
          id: 'e1-q3-t3',
          name: 'Sınır değeri testi (hacim = 40 -> Bölge 2)',
          category: 'boundary',
          input: '1453 2024\n2 4 5\n',
          expectedOutput: 'Bolge 2',
          requiredKeywords: ['Bolge 2'],
          requiredNumbers: [2],
        },
        {
          id: 'e1-q3-t4',
          name: 'Bölge 3 üst sınır (hacim = 75)',
          category: 'boundary',
          input: '9999 2024\n1453 2024\n3 5 5\n',
          expectedOutput: 'Bolge 3',
          requiredKeywords: ['Bolge 3'],
          requiredNumbers: [3],
        },
        {
          id: 'e1-q3-t5',
          name: 'Çoklu hatalı giriş + Bölge 4 (hacim = 120)',
          category: 'edge',
          input: '1000 1000\n1453 0000\n0000 2024\n1453 2024\n4 5 6\n',
          expectedOutput: 'Bolge 4',
          requiredKeywords: ['Bolge 4'],
          requiredNumbers: [4],
        },
      ],
    },
    {
      id: 'exam-1-q4',
      examId: 'exam-1',
      groupNumber: 4,
      subLabel: '4',
      type: 'c_coding',
      topic: 'Tek Boyutlu Diziler ile Filtreleme ve Ortalama',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 4 — Laboratuvar Sıcaklık Ölçümlerini Filtreleme',
      prompt:
        'Bir laboratuvar deneyinden elde edilen **8 adet** ondalıklı (`float`) sıcaklık ölçümü klavyeden girilecektir. Ardından kullanıcı bir `esik` sıcaklık değeri girecektir.\n\n' +
        '1. 8 ölçümü `olcum[8]` dizisine kaydediniz.\n' +
        '2. `esik` değerinden **kesin olarak büyük** (`olcum[i] > esik`) olan ölçümleri `yuksek[8]` adlı ikinci bir diziye aktarınız.\n' +
        '3. İkinci diziye aktarılan değerleri aralarında boşluk bırakarak (2 ondalık basamakla `%.2f`) yazdırınız, ardından ortalamasını `Ortalama=%.2f` biçiminde yazdırınız.\n' +
        '4. Eğer eşik değerinden büyük hiçbir ölçüm yoksa `Bulunamadi` ve `Ortalama=0.00` yazdırınız (sıfıra bölme hatasından kaçınınız).\n\n' +
        '**Örnek Girdi:** `18.5 22.0 19.0 25.5 21.0 20.0 24.0 17.5  21.5`\n' +
        '**Beklenen Çıktı:**\n`22.00 25.50 24.00`\n`Ortalama=23.83`',
      starterCode: `#include <stdio.h>

int main(void) {
    float olcum[8], yuksek[8];
    float esik, toplam = 0.0f, ort = 0.0f;
    int i, sayac = 0;

    // 8 ölçüm değerini okuyun, esik değerini alın ve filtreleyin

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    float olcum[8], yuksek[8];
    float esik, toplam = 0.0f, ort = 0.0f;
    int i, sayac = 0;

    for (i = 0; i < 8; i++) {
        scanf("%f", &olcum[i]);
    }
    scanf("%f", &esik);

    for (i = 0; i < 8; i++) {
        if (olcum[i] > esik) {
            yuksek[sayac] = olcum[i];
            toplam += yuksek[sayac];
            sayac++;
        }
    }

    if (sayac == 0) {
        printf("Bulunamadi\\nOrtalama=0.00\\n");
    } else {
        for (i = 0; i < sayac; i++) {
            printf("%.2f", yuksek[i]);
            if (i < sayac - 1) {
                printf(" ");
            }
        }
        ort = toplam / sayac;
        printf("\\nOrtalama=%.2f\\n", ort);
    }

    return 0;
}
`,
      detailedExplanation:
        'İkinci diziye aktarımda ayrı bir `sayac` indeksi tutulur; her eşleşmede `yuksek[sayac] = olcum[i]` yazılır ve `sayac` artırılır. Kaynak PDF\'deki cevap anahtarının aksine büyüktür (`>`) operatörü korunur ve `sayac == 0` durumunda sıfıra bölme (`0.0 / 0`) engellenir.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 4 (Tek boyutlu dizi filtreleme, ikinci diziye aktarma ve ortalama)',
      evaluationMethod: 'GCC derleme + 5 test senaryosu (sıfır eşleşme ve negatif dahil) + rubrik + EVREN',
      hints: [
        'İkinci diziye aktarırken `yuksek[i]` değil, yalnızca eşleşen elemanlarda artan `yuksek[sayac]` indeksini kullanın.',
        '`sayac == 0` olduğunda `toplam / sayac` işlemi yaparsanız `NaN` hatası alırsınız.',
      ],
      rubric: buildCodingRubric('exam-1-q4', {
        logic: 'Ölçümleri okuma, eşik karşılaştırması ile ikinci diziye aktarma ve ortalama alma.',
        variables: '8 elemanlı iki float tek boyutlu dizi, toplam, eşik ve sayaç değişkenleri.',
        controlFlow: 'Okuma ve filtreleme for döngüleri ile `sayac == 0` sıfıra bölme koruması.',
        testAccuracy: 'Normal, negatif, eşit sınır değer ve hiç eşleşmeme senaryolarını geçme.',
        outputFormat: 'Filtrelenen değerleri ve `Ortalama=%.2f` sonucunu doğru yazdırma.',
      }),
      testCases: [
        {
          id: 'e1-q4-t1',
          name: 'Normal pozitif sıcaklık ölçümleri',
          category: 'normal',
          input: '18.5 22.0 19.0 25.5 21.0 20.0 24.0 17.5 21.5\n',
          expectedOutput: '22.00 25.50 24.00\nOrtalama=23.83',
          requiredNumbers: [22.0, 25.5, 24.0, 23.83],
          requiredKeywords: ['Ortalama'],
        },
        {
          id: 'e1-q4-t2',
          name: 'Negatif ve sıfır sıcaklık ölçümleri',
          category: 'negative_zero',
          input: '-12.0 -5.0 0.0 3.0 -2.0 4.0 -8.0 1.0 -3.0\n',
          expectedOutput: '0.00 3.00 -2.00 4.00 1.00\nOrtalama=1.20',
          requiredNumbers: [0.0, 3.0, -2.0, 4.0, 1.0, 1.2],
          requiredKeywords: ['Ortalama'],
        },
        {
          id: 'e1-q4-t3',
          name: 'Eşik değere eşit değerlerin dışlanması (sınır)',
          category: 'boundary',
          input: '10.0 20.0 20.0 20.0 25.0 15.0 20.0 30.0 20.0\n',
          expectedOutput: '25.00 30.00\nOrtalama=27.50',
          requiredNumbers: [25.0, 30.0, 27.5],
          requiredKeywords: ['Ortalama'],
        },
        {
          id: 'e1-q4-t4',
          name: 'Tüm değerlerin eşit ve eşikle aynı olması (0 eşleşme)',
          category: 'equal_values',
          input: '15.0 15.0 15.0 15.0 15.0 15.0 15.0 15.0 15.0\n',
          expectedOutput: 'Bulunamadi\nOrtalama=0.00',
          requiredNumbers: [0.0],
          requiredKeywords: ['Ortalama'],
        },
        {
          id: 'e1-q4-t5',
          name: 'Tüm ölçümlerin eşikten büyük olması',
          category: 'edge',
          input: '10.0 12.0 14.0 16.0 18.0 20.0 22.0 24.0 5.0\n',
          expectedOutput: '10.00 12.00 14.00 16.00 18.00 20.00 22.00 24.00\nOrtalama=17.00',
          requiredNumbers: [10.0, 12.0, 14.0, 16.0, 18.0, 20.0, 22.0, 24.0, 17.0],
          requiredKeywords: ['Ortalama'],
        },
      ],
    },
    {
      id: 'exam-1-q5',
      examId: 'exam-1',
      groupNumber: 5,
      subLabel: '5',
      type: 'c_coding',
      topic: 'Bütünleşik C Programlama (Paralel Tek Boyutlu Diziler)',
      difficulty: 'Orta',
      points: 20,
      title: 'Soru 5 — Sınıf Vize-Final Başarı Analizi (1B Dizi)',
      prompt:
        'Bir sınıftaki **5 öğrencinin** vize ve final notları klavyeden sırayla (her öğrenci için `vize final` tamsayı çifti olarak) girilecektir. İşlemleri **yalnızca tek boyutlu diziler** (`vize[5]`, `final[5]`, `basari[5]`) kullanarak çözünüz *(iki boyutlu dizi kullanmayınız)*:\n\n' +
        '1. Her öğrencinin başarı notunu `basari[i] = vize[i] * 0.4 + final[i] * 0.6` formülüyle `float` olarak hesaplayınız.\n' +
        '2. Tüm öğrencilerin başarı notlarını sırayla `%.2f` biçiminde yazdırınız.\n' +
        '3. Sınıf ortalamasını `SinifOrt=%.2f` ve başarı notu **50.0 ve üzeri** (`>= 50.0`) olan geçen öğrenci sayısını `Gecen=%d` olarak yazdırınız.\n\n' +
        '**Örnek Girdi:** `40 66  20 55  60 47  78 85  12 74`\n' +
        '**Beklenen Çıktı:**\n`55.60 41.00 52.20 82.20 49.20`\n`SinifOrt=56.04`\n`Gecen=3`',
      starterCode: `#include <stdio.h>

int main(void) {
    int vize[5], final[5];
    float basari[5];
    float toplam = 0.0f;
    int i, gecen = 0;

    // 5 öğrencinin vize ve final notlarını okuyup hesaplayınız

    return 0;
}
`,
      referenceSolution: `#include <stdio.h>

int main(void) {
    int vize[5], final[5];
    float basari[5];
    float toplam = 0.0f;
    int i, gecen = 0;

    for (i = 0; i < 5; i++) {
        scanf("%d %d", &vize[i], &final[i]);
        basari[i] = vize[i] * 0.4f + final[i] * 0.6f;
        toplam += basari[i];
        if (basari[i] >= 50.0f) {
            gecen++;
        }
    }

    for (i = 0; i < 5; i++) {
        printf("%.2f", basari[i]);
        if (i < 4) {
            printf(" ");
        }
    }
    printf("\\nSinifOrt=%.2f\\nGecen=%d\\n", toplam / 5.0f, gecen);

    return 0;
}
`,
      detailedExplanation:
        'Kaynak PDF Soru 5\'teki tablo problemi tek boyutlu paralel dizilerle (`vize[5]`, `final[5]`, `basari[5]`) çözülür. `0.4` ve `0.6` ondalıklı çarpanları `float` aritmetiği kullanıldığı için kesirli notları yuvarlama kaybı olmadan korur.',
      pdfCompetencyMatch: 'Kaynak PDF Soru 5 kazanımının 1B dizi müfredatına uyarlanmış biçimi',
      evaluationMethod: 'GCC derleme + 5 test senaryosu + rubrik + EVREN incelemesi',
      hints: [
        'İki boyutlu dizi yerine `vize[5]`, `final[5]` ve `basari[5]` tek boyutlu dizilerini aynı `i` indeksiyle ilişkilendirin.',
        '`basari[i]` değerini `float` olarak saklayın; `int` yaparsanız ondalık kısımlar kaybolur.',
      ],
      rubric: buildCodingRubric('exam-1-q5', {
        logic: 'Her öğrenci için ağırlıklı not, sınıf toplamı/ortalaması ve geçen sayacı mantığı.',
        variables: 'Paralel tek boyutlu vize, final (int) ve basari (float) dizileri.',
        controlFlow: '5 adımlı okuma-hesaplama döngüsü ve >= 50.0 geçme koşulu.',
        testAccuracy: 'Sınır değer (50.00), tümü kalan, tümü geçen ve sıfır not senaryolarını geçme.',
        outputFormat: '5 başarı notu, `SinifOrt=%.2f` ve `Gecen=%d` çıktı biçimi.',
      }),
      testCases: [
        {
          id: 'e1-q5-t1',
          name: 'Kaynak PDF not tablosu değerleri',
          category: 'normal',
          input: '40 66 20 55 60 47 78 85 12 74\n',
          expectedOutput: '55.60 41.00 52.20 82.20 49.20\nSinifOrt=56.04\nGecen=3',
          requiredNumbers: [55.6, 41.0, 52.2, 82.2, 49.2, 56.04, 3],
          requiredKeywords: ['SinifOrt', 'Gecen'],
        },
        {
          id: 'e1-q5-t2',
          name: 'Tam sınır geçme notu (50.00)',
          category: 'boundary',
          input: '50 50 49 50 80 30 20 70 100 16\n',
          expectedOutput: '50.00 49.60 50.00 50.00 49.60\nSinifOrt=49.84\nGecen=3',
          requiredNumbers: [50.0, 49.6, 50.0, 50.0, 49.6, 49.84, 3],
          requiredKeywords: ['SinifOrt', 'Gecen'],
        },
        {
          id: 'e1-q5-t3',
          name: 'Tüm öğrencilerin sıfır alması',
          category: 'negative_zero',
          input: '0 0 0 0 0 0 0 0 0 0\n',
          expectedOutput: '0.00 0.00 0.00 0.00 0.00\nSinifOrt=0.00\nGecen=0',
          requiredNumbers: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0],
          requiredKeywords: ['SinifOrt', 'Gecen'],
        },
        {
          id: 'e1-q5-t4',
          name: 'Tüm öğrencilerin tam not alması',
          category: 'equal_values',
          input: '100 100 100 100 100 100 100 100 100 100\n',
          expectedOutput: '100.00 100.00 100.00 100.00 100.00\nSinifOrt=100.00\nGecen=5',
          requiredNumbers: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 5],
          requiredKeywords: ['SinifOrt', 'Gecen'],
        },
        {
          id: 'e1-q5-t5',
          name: 'Karma notlar (hiçbiri 50 geçemiyor)',
          category: 'edge',
          input: '30 40 10 60 45 45 70 30 0 80\n',
          expectedOutput: '36.00 40.00 45.00 46.00 48.00\nSinifOrt=43.00\nGecen=0',
          requiredNumbers: [36.0, 40.0, 45.0, 46.0, 48.0, 43.0, 0],
          requiredKeywords: ['SinifOrt', 'Gecen'],
        },
      ],
    },
  ],
};
