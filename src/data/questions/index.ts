import type { Question, ThemeId } from '../types';
import { PVR_QUESTIONS } from './pvr';
import { SIP_QUESTIONS } from './sip';
import { DD_QUESTIONS } from './dd';
import { HGC_QUESTIONS } from './hgc';
import { VSF_QUESTIONS } from './vsf';

export const QUESTIONS: Question[] = [
  ...PVR_QUESTIONS,
  ...SIP_QUESTIONS,
  ...DD_QUESTIONS,
  ...HGC_QUESTIONS,
  ...VSF_QUESTIONS,
];

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);

export function questionsOfTheme(theme: ThemeId): Question[] {
  return QUESTIONS.filter((q) => q.theme === theme);
}

export function questionsOfChapter(chapterId: string): Question[] {
  return QUESTIONS.filter((q) => q.chapter === chapterId);
}
