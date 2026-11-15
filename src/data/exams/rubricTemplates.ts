import type { RubricItem } from '../../shared/types.js';

export function buildMcqRubric(questionId: string, points = 2): RubricItem[] {
  return [
    {
      id: `${questionId}-r1`,
      label: 'Doğru Kavram / Çıktı Seçimi',
      category: 'logic',
      maxPoints: points,
      description: 'Sorudaki C programlama kuralını veya kısa kod izlemesini doğru belirleme.',
    },
  ];
}

export function buildCodeOutputRubric(questionId: string, points = 7.5): RubricItem[] {
  return [
    {
      id: `${questionId}-r1`,
      label: 'Değişken ve Operatör İzleme',
      category: 'logic',
      maxPoints: 3.5,
      description: 'Ara satırlardaki değişken değerlerini ve yan etkileri doğru izleme.',
    },
    {
      id: `${questionId}-r2`,
      label: 'Kontrol Akışı ve Biçim',
      category: 'output_format',
      maxPoints: points - 3.5,
      description: 'Koşul/döngü dallanmaları ile \\n ve \\t kaçış karakterlerini doğru yansıtma.',
    },
  ];
}

export function buildAlgorithmFlowchartRubric(questionId: string): RubricItem[] {
  return [
    {
      id: `${questionId}-r1`,
      label: 'Adım Adım Algoritma Mantığı',
      category: 'logic',
      maxPoints: 4.5,
      description: 'Başlangıç, veri girişi, değişken ilk değerleri ve temel hesap adımlarını kurma.',
    },
    {
      id: `${questionId}-r2`,
      label: 'Algoritma Döngü ve Çıktı Adımları',
      category: 'control_flow',
      maxPoints: 3,
      description: 'Tekrar koşulu, sayaç/toplam güncellemesi ve bitiş çıktısını doğru sıralama.',
    },
    {
      id: `${questionId}-r3`,
      label: 'Akış Diyagramı Başlangıç/Bitiş ve Bağlantı Bütünlüğü',
      category: 'variables',
      maxPoints: 3.5,
      description: 'Başla ve Bitir düğümleri arasında kopuk düğüm bırakmadan erişilebilir akış kurma.',
    },
    {
      id: `${questionId}-r4`,
      label: 'Karar Dalları (E/H) ve Döngü Geri Bağlantısı',
      category: 'test_accuracy',
      maxPoints: 4,
      description: 'Karar baklavalarından E/H dallarını çıkarma ve döngü geri okunu doğru bağlama.',
    },
  ];
}

export function buildCodingRubric(
  questionId: string,
  descriptions: {
    logic: string;
    variables: string;
    controlFlow: string;
    testAccuracy: string;
    outputFormat: string;
  },
): RubricItem[] {
  return [
    {
      id: `${questionId}-r1`,
      label: 'Problemin Temel Mantığı',
      category: 'logic',
      maxPoints: 4,
      description: descriptions.logic,
    },
    {
      id: `${questionId}-r2`,
      label: 'Uygun Veri Yapısı ve Değişkenler',
      category: 'variables',
      maxPoints: 3,
      description: descriptions.variables,
    },
    {
      id: `${questionId}-r3`,
      label: 'Koşul ve Döngü Mantığı',
      category: 'control_flow',
      maxPoints: 5,
      description: descriptions.controlFlow,
    },
    {
      id: `${questionId}-r4`,
      label: 'Test Senaryolarında Doğruluk',
      category: 'test_accuracy',
      maxPoints: 6,
      description: descriptions.testAccuracy,
    },
    {
      id: `${questionId}-r5`,
      label: 'İstenen Çıktı Biçimi',
      category: 'output_format',
      maxPoints: 2,
      description: descriptions.outputFormat,
    },
  ];
}
