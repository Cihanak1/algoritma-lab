import type { ExamDefinition, Question } from '../../shared/types.js';
import { exam1 } from './exam1.js';
import { exam2 } from './exam2.js';
import { exam3 } from './exam3.js';
import { exam4 } from './exam4.js';
import { exam5 } from './exam5.js';

export const EXAMS: ExamDefinition[] = [exam1, exam2, exam3, exam4, exam5];

export function getExamById(examId: string): ExamDefinition | undefined {
  return EXAMS.find((exam) => exam.id === examId);
}

export function getQuestionById(questionId: string): Question | undefined {
  for (const exam of EXAMS) {
    const found = exam.questions.find((q) => q.id === questionId);
    if (found) return found;
  }
  return undefined;
}
