import type { Chapter, RetenirItem } from '../types';
import { PVR_CHAPTERS } from './pvr';
import { SIP_CHAPTERS } from './sip';
import { DD_CHAPTERS } from './dd';
import { HGC_CHAPTERS } from './hgc';
import { VSF_CHAPTERS } from './vsf';

export const CHAPTERS: Chapter[] = [...PVR_CHAPTERS, ...SIP_CHAPTERS, ...DD_CHAPTERS, ...HGC_CHAPTERS, ...VSF_CHAPTERS];

export const CHAPTER_BY_ID: Record<string, Chapter> = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

export interface Flashcard extends RetenirItem {
  chapter: string;
}

/** Toutes les flashcards : chaque élément « À retenir » est une carte (recto = notion, verso = réponse). */
export const FLASHCARDS: Flashcard[] = CHAPTERS.flatMap((c) => c.retenir.map((r) => ({ ...r, chapter: c.id })));

export const FLASHCARD_BY_ID: Record<string, Flashcard> = Object.fromEntries(FLASHCARDS.map((f) => [f.id, f]));
