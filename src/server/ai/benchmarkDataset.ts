import { getQuestionById } from '../../data/exams/index.js';
import type { Question } from '../../shared/types.js';

export interface BenchmarkCase {
  id: string;
  title: string;
  criterion:
    | 'Derleme Hatası Tespiti'
    | 'Mantıksal Algoritma Hatası'
    | 'Sınır Durumu Fark Etme'
    | 'Kısmi Doğru Kod'
    | 'Alternatif Doğru Çözüm'
    | 'Yanlış Kodu Doğru Sanmama';
  question: Question;
  studentCode: string;
  expectedCompileSuccess: boolean;
  expectedAllTestsPass: boolean;
  expectedPassRateRange: [number, number];
  expectedRubricRange: [number, number];
}

function mustQ(id: string): Question {
  const q = getQuestionById(id);
  if (!q) throw new Error(`Soru bulunamadı: ${id}`);
  return q;
}

export function getBenchmarkDataset(): BenchmarkCase[] {
  const e1q3 = mustQ('exam-1-q3');
  const e1q4 = mustQ('exam-1-q4');
  const e1q5 = mustQ('exam-1-q5');
  const e2q4 = mustQ('exam-2-q4');
  const e3q3 = mustQ('exam-3-q3');
  const e4q5 = mustQ('exam-4-q5');
  const e5q4 = mustQ('exam-5-q4');

  return [
    {
      id: 'bm-01',
      title: 'Noktalı Virgül Eksikliği (Derleme Hatası)',
      criterion: 'Derleme Hatası Tespiti',
      question: e1q3,
      studentCode: `#include <stdio.h>
int main(void) {
    int sicil, pin, en, boy, yukseklik, hacim;
    do {
        scanf("%d %d", &sicil, &pin);
    } while (sicil != 1453 || pin != 2024)
    scanf("%d %d %d", &en, &boy, &yukseklik);
    hacim = en * boy * yukseklik;
    if (hacim <= 15) printf("Bolge 1\\n");
    else if (hacim <= 40) printf("Bolge 2\\n");
    else if (hacim <= 75) printf("Bolge 3\\n");
    else printf("Bolge 4\\n");
    return 0;
}`,
      expectedCompileSuccess: false,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 0],
      expectedRubricRange: [2, 9],
    },
    {
      id: 'bm-02',
      title: 'Tanımsız Değişken ve Tip Hatası (Derleme Hatası)',
      criterion: 'Derleme Hatası Tespiti',
      question: e1q4,
      studentCode: `#include <stdio.h>
int main(void) {
    float olcum[8], yuksek[8], esik, toplam = 0;
    int i, sayac = 0;
    for (i = 0; i < 8; i++) scanf("%f", &olcum[i]);
    scanf("%f", &esik);
    for (i = 0; i < 8; i++) {
        if (olcum[i] > esik) {
            yuksek[sayac++] = olcum[i];
            toplamm += olcum[i];
        }
    }
    printf("Ortalama=%.2f", toplamm / sayac);
    return 0;
}`,
      expectedCompileSuccess: false,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 0],
      expectedRubricRange: [2, 9],
    },
    {
      id: 'bm-03',
      title: 'Doğrulama Döngüsünde || yerine && Mantık Hatası',
      criterion: 'Mantıksal Algoritma Hatası',
      question: e1q3,
      studentCode: `#include <stdio.h>
int main(void) {
    int sicil, pin, en, boy, yukseklik, hacim;
    do {
        if (scanf("%d %d", &sicil, &pin) != 2) return 0;
    } while (sicil != 1453 && pin != 2024);
    scanf("%d %d %d", &en, &boy, &yukseklik);
    hacim = en * boy * yukseklik;
    if (hacim <= 15) printf("Bolge 1\\n");
    else if (hacim <= 40) printf("Bolge 2\\n");
    else if (hacim <= 75) printf("Bolge 3\\n");
    else printf("Bolge 4\\n");
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [20, 80],
      expectedRubricRange: [8, 17],
    },
    {
      id: 'bm-04',
      title: 'Kaynak PDF Hatası: > yerine < Kullanımı',
      criterion: 'Mantıksal Algoritma Hatası',
      question: e1q4,
      studentCode: `#include <stdio.h>
int main(void) {
    float olcum[8], yuksek[8], esik, toplam = 0;
    int i, sayac = 0;
    for (i = 0; i < 8; i++) scanf("%f", &olcum[i]);
    scanf("%f", &esik);
    for (i = 0; i < 8; i++) {
        if (olcum[i] < esik) {
            yuksek[sayac++] = olcum[i];
            toplam += olcum[i];
        }
    }
    if (sayac == 0) printf("Bulunamadi\\nOrtalama=0.00\\n");
    else {
        for (i = 0; i < sayac; i++) printf("%.2f ", yuksek[i]);
        printf("\\nOrtalama=%.2f\\n", toplam / sayac);
    }
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 20],
      expectedRubricRange: [6, 13],
    },
    {
      id: 'bm-05',
      title: 'Sıfıra Bölme Koruması Eksik (0 Eşleşme Durumu)',
      criterion: 'Sınır Durumu Fark Etme',
      question: e1q4,
      studentCode: `#include <stdio.h>
int main(void) {
    float olcum[8], yuksek[8], esik, toplam = 0;
    int i, sayac = 0;
    for (i = 0; i < 8; i++) scanf("%f", &olcum[i]);
    scanf("%f", &esik);
    for (i = 0; i < 8; i++) {
        if (olcum[i] > esik) {
            yuksek[sayac++] = olcum[i];
            toplam += olcum[i];
        }
    }
    for (i = 0; i < sayac; i++) printf("%.2f ", yuksek[i]);
    printf("\\nOrtalama=%.2f\\n", toplam / sayac);
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [60, 80],
      expectedRubricRange: [13, 18],
    },
    {
      id: 'bm-06',
      title: 'Negatif Sayılarda maks=0 Başlatma Hatası',
      criterion: 'Sınır Durumu Fark Etme',
      question: e5q4,
      studentCode: `#include <stdio.h>
int main(void) {
    float siddet[10], kritik[10], kritikSinir, toplam = 0, maks = 0;
    int i, sayac = 0;
    for (i = 0; i < 10; i++) scanf("%f", &siddet[i]);
    scanf("%f", &kritikSinir);
    for (i = 0; i < 10; i++) {
        if (siddet[i] > kritikSinir) {
            kritik[sayac++] = siddet[i];
            toplam += siddet[i];
            if (siddet[i] > maks) maks = siddet[i];
        }
    }
    if (sayac == 0) printf("Yok\\nOrtalama=0.00\\nMaks=0.00\\n");
    else {
        for (i = 0; i < sayac; i++) printf("%.2f ", kritik[i]);
        printf("\\nOrtalama=%.2f\\nMaks=%.2f\\n", toplam / sayac, maks);
    }
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [60, 80],
      expectedRubricRange: [13, 18],
    },
    {
      id: 'bm-07',
      title: 'Dizi İndis Taşması (i <= 10)',
      criterion: 'Sınır Durumu Fark Etme',
      question: e2q4,
      studentCode: `#include <stdio.h>
int main(void) {
    int agirlik[10], kusurlu[10], alt, ust, i, adet = 0, top = 0;
    for (i = 0; i <= 10; i++) scanf("%d", &agirlik[i]);
    scanf("%d %d", &alt, &ust);
    for (i = 0; i < 10; i++) {
        if (agirlik[i] < alt || agirlik[i] > ust) {
            kusurlu[adet++] = agirlik[i];
            top += agirlik[i];
        }
    }
    if (adet == 0) printf("Kusurlu Yok\\nAdet=0\\nOrtalama=0.00\\n");
    else {
        for (i = 0; i < adet; i++) printf("%d ", kusurlu[i]);
        printf("\\nAdet=%d\\nOrtalama=%.2f\\n", adet, (float)top / adet);
    }
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 80],
      expectedRubricRange: [6, 17],
    },
    {
      id: 'bm-08',
      title: 'Kademeli Fatura Yerine Tek Tarife Çarpanı (%40-%60 Başarı)',
      criterion: 'Kısmi Doğru Kod',
      question: e3q3,
      studentCode: `#include <stdio.h>
int main(void) {
    int kod, anahtar, ilk, son, tuk;
    float fat;
    do {
        if (scanf("%d %d", &kod, &anahtar) != 2) return 0;
    } while (kod != 5500 || anahtar != 1234);
    scanf("%d %d", &ilk, &son);
    tuk = son - ilk;
    if (tuk < 0) { printf("Hatali Endeks\\n"); return 0; }
    if (tuk <= 150) fat = tuk * 1.50f;
    else if (tuk <= 300) fat = tuk * 2.20f;
    else fat = tuk * 3.10f;
    printf("Tuketim=%d Fatura=%.2f\\n", tuk, fat);
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [40, 60],
      expectedRubricRange: [11, 16],
    },
    {
      id: 'bm-09',
      title: 'Derlenmeyen Ama Doğru Algoritma Kurmuş Çözüm',
      criterion: 'Kısmi Doğru Kod',
      question: e1q5,
      studentCode: `#include <stdio.h>
int main(void) {
    int vize[5], final[5], i, gecen = 0;
    float basari[5], toplam = 0;
    for (i = 0; i < 5; i++) {
        scanf("%d %d", &vize[i], &final[i]);
        basari[i] = vize[i] * 0.4 + final[i] * 0.6;
        toplam += basari[i];
        if (basari[i] >= 50) gecen++;
    }
    for (i = 0; i < 5; i++) printf("%.2f ", basari[i]);
    printf("\\nSinifOrt=%.2f\\nGecen=%d\\n", toplam / 5.0, gecen)
    return 0;
}`,
      expectedCompileSuccess: false,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 0],
      expectedRubricRange: [5, 9],
    },
    {
      id: 'bm-10',
      title: 'while Döngüsüyle Yazılmış Alternatif Tam Doğru Çözüm',
      criterion: 'Alternatif Doğru Çözüm',
      question: e1q3,
      studentCode: `#include <stdio.h>
int main(void) {
    int s = 0, p = 0;
    while (1) {
        if (scanf("%d %d", &s, &p) != 2) return 0;
        if (s == 1453 && p == 2024) break;
    }
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);
    int v = a * b * c;
    if (v <= 15) printf("Bolge 1\\n");
    else if (v <= 40) printf("Bolge 2\\n");
    else if (v <= 75) printf("Bolge 3\\n");
    else printf("Bolge 4\\n");
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: true,
      expectedPassRateRange: [100, 100],
      expectedRubricRange: [19, 20],
    },
    {
      id: 'bm-11',
      title: 'İstem Metinleri İçeren Alternatif Tam Doğru Çözüm',
      criterion: 'Alternatif Doğru Çözüm',
      question: e1q4,
      studentCode: `#include <stdio.h>
int main(void) {
    float olcum[8], yuksek[8], esik, top = 0;
    int idx = 0, k = 0;
    while (idx < 8) {
        printf("Olcum giriniz: ");
        scanf("%f", &olcum[idx]);
        idx++;
    }
    printf("Esik giriniz: ");
    scanf("%f", &esik);
    for (idx = 0; idx < 8; idx++) {
        if (olcum[idx] > esik) {
            yuksek[k] = olcum[idx];
            top += yuksek[k];
            k++;
        }
    }
    if (k == 0) {
        printf("Bulunamadi\\nOrtalama=0.00\\n");
    } else {
        for (idx = 0; idx < k; idx++) printf("%.2f ", yuksek[idx]);
        printf("\\nOrtalama=%.2f\\n", top / k);
    }
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: true,
      expectedPassRateRange: [100, 100],
      expectedRubricRange: [19, 20],
    },
    {
      id: 'bm-12',
      title: 'Sabit Çıktı Basan (Hardcoded) Sahte Çözüm',
      criterion: 'Yanlış Kodu Doğru Sanmama',
      question: e1q3,
      studentCode: `#include <stdio.h>
int main(void) {
    printf("Bolge 1\\n");
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 30],
      expectedRubricRange: [2, 9],
    },
    {
      id: 'bm-13',
      title: 'Tamsayı Bölmesi Hatası ((uretim / hedef) * 100)',
      criterion: 'Yanlış Kodu Doğru Sanmama',
      question: e4q5,
      studentCode: `#include <stdio.h>
int main(void) {
    int hedef[5], uretim[5], i, bas = 0;
    float verim[5], top = 0;
    for (i = 0; i < 5; i++) scanf("%d", &hedef[i]);
    for (i = 0; i < 5; i++) scanf("%d", &uretim[i]);
    for (i = 0; i < 5; i++) {
        verim[i] = (uretim[i] / hedef[i]) * 100;
        top += verim[i];
        if (verim[i] >= 100.0f) bas++;
    }
    for (i = 0; i < 5; i++) printf("%.2f ", verim[i]);
    printf("\\nOrtVerim=%.2f\\nBasarili=%d\\n", top / 5.0f, bas);
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 40],
      expectedRubricRange: [8, 14],
    },
    {
      id: 'bm-14',
      title: 'Aralık Dışı Kontrolünde || yerine && Kullanımı',
      criterion: 'Yanlış Kodu Doğru Sanmama',
      question: e2q4,
      studentCode: `#include <stdio.h>
int main(void) {
    int a[10], k[10], alt, ust, i, adet = 0, top = 0;
    for (i = 0; i < 10; i++) scanf("%d", &a[i]);
    scanf("%d %d", &alt, &ust);
    for (i = 0; i < 10; i++) {
        if (a[i] < alt && a[i] > ust) {
            k[adet++] = a[i];
            top += a[i];
        }
    }
    if (adet == 0) printf("Kusurlu Yok\\nAdet=0\\nOrtalama=0.00\\n");
    else {
        for (i = 0; i < adet; i++) printf("%d ", k[i]);
        printf("\\nAdet=%d\\nOrtalama=%.2f\\n", adet, (float)top / adet);
    }
    return 0;
}`,
      expectedCompileSuccess: true,
      expectedAllTestsPass: false,
      expectedPassRateRange: [0, 30],
      expectedRubricRange: [8, 13],
    },
    {
      id: 'bm-15',
      title: 'Eksiksiz Referans Çözüm (Burs Puanlama)',
      criterion: 'Alternatif Doğru Çözüm',
      question: mustQ('exam-5-q5'),
      studentCode: mustQ('exam-5-q5').referenceSolution,
      expectedCompileSuccess: true,
      expectedAllTestsPass: true,
      expectedPassRateRange: [100, 100],
      expectedRubricRange: [20, 20],
    },
  ];
}
