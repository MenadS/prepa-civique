import { useSyncExternalStore } from 'react';
import type { ThemeId } from '../data/types';
import { review, type CardState, type Grade } from './srs';

/** Statistiques d’une question : vues, bonnes, mauvaises, dernière réponse fausse ?, date. */
export interface QStat {
  s: number;
  c: number;
  w: number;
  lw: boolean;
  t: number;
}

export interface ExamResult {
  id: string;
  examId: string;
  label: string;
  date: number;
  score: number;
  total: number;
  perTheme: Partial<Record<ThemeId, [number, number]>>;
  duration: number; // secondes
  order: string[];
  answers: Record<string, number | null>; // indice de la proposition choisie (0 = bonne réponse)
  timeUp: boolean;
}

export interface ExamAttempt {
  examId: string;
  label: string;
  order: string[];
  answers: Record<string, number | null>;
  flags: string[];
  startedAt: number;
  salt: string;
}

export interface DayLog {
  q: number; // questions répondues
  f: number; // flashcards révisées
  s?: boolean; // séance quotidienne terminée
}

export interface State {
  v: 1;
  cards: Record<string, CardState>;
  q: Record<string, QStat>;
  exams: ExamResult[];
  attempt: ExamAttempt | null;
  days: Record<string, DayLog>;
  read: Record<string, number>; // chapitres lus
  dailyMinutes: 15 | 20 | 30;
}

const KEY = 'examen-civique:v1';

const EMPTY: State = { v: 1, cards: {}, q: {}, exams: [], attempt: null, days: {}, read: {}, dailyMinutes: 20 };

function load(): State {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<State>;
    if (parsed.v !== 1) return { ...EMPTY };
    return { ...EMPTY, ...parsed } as State;
  } catch {
    return { ...EMPTY };
  }
}

let state: State = load();
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* stockage indisponible : on continue en mémoire */
  }
  listeners.forEach((l) => l());
}

/** Être prévenu de chaque modification de la progression (utilisé par la synchronisation). */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState(): State {
  return state;
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => selector(state),
  );
}

export function today(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function bumpDay(s: State, patch: Partial<DayLog>): Record<string, DayLog> {
  const key = today();
  const cur = s.days[key] ?? { q: 0, f: 0 };
  return {
    ...s.days,
    [key]: { q: cur.q + (patch.q ?? 0), f: cur.f + (patch.f ?? 0), s: patch.s ?? cur.s },
  };
}

export const actions = {
  answer(questionId: string, correct: boolean) {
    const prev = state.q[questionId] ?? { s: 0, c: 0, w: 0, lw: false, t: 0 };
    commit({
      ...state,
      q: {
        ...state.q,
        [questionId]: {
          s: prev.s + 1,
          c: prev.c + (correct ? 1 : 0),
          w: prev.w + (correct ? 0 : 1),
          lw: !correct,
          t: Date.now(),
        },
      },
      days: bumpDay(state, { q: 1 }),
    });
  },
  grade(cardId: string, grade: Grade) {
    commit({
      ...state,
      cards: { ...state.cards, [cardId]: review(state.cards[cardId], grade, Date.now()) },
      days: bumpDay(state, { f: 1 }),
    });
  },
  markRead(chapterId: string) {
    if (state.read[chapterId]) return;
    commit({ ...state, read: { ...state.read, [chapterId]: Date.now() } });
  },
  startExam(attempt: ExamAttempt) {
    commit({ ...state, attempt });
  },
  updateAttempt(patch: Partial<ExamAttempt>) {
    if (!state.attempt) return;
    commit({ ...state, attempt: { ...state.attempt, ...patch } });
  },
  abandonExam() {
    commit({ ...state, attempt: null });
  },
  finishExam(result: ExamResult) {
    const q = { ...state.q };
    for (const id of result.order) {
      const a = result.answers[id];
      const correct = a === 0;
      const prev = q[id] ?? { s: 0, c: 0, w: 0, lw: false, t: 0 };
      q[id] = { s: prev.s + 1, c: prev.c + (correct ? 1 : 0), w: prev.w + (correct ? 0 : 1), lw: !correct, t: result.date };
    }
    commit({
      ...state,
      q,
      exams: [...state.exams, result],
      attempt: null,
      days: bumpDay(state, { q: result.order.length }),
    });
  },
  completeDaily() {
    commit({ ...state, days: bumpDay(state, { s: true }) });
  },
  setDailyMinutes(m: 15 | 20 | 30) {
    commit({ ...state, dailyMinutes: m });
  },
  reset() {
    commit({ ...EMPTY });
  },
  /** Applique la progression fusionnée avec un autre appareil (l’examen en cours reste celui de cet appareil). */
  applySynced(merged: Pick<State, 'cards' | 'q' | 'exams' | 'days' | 'read'>) {
    commit({ ...state, ...merged });
  },
  importState(next: State) {
    if (next && next.v === 1) commit({ ...EMPTY, ...next });
  },
};

/** Nombre de jours consécutifs d’activité (jusqu’à aujourd’hui ou hier). */
export function streak(days: Record<string, DayLog>, now = Date.now()): number {
  let n = 0;
  let t = now;
  if (!days[today(t)]) t -= 86400000;
  while (days[today(t)] && (days[today(t)].q > 0 || days[today(t)].f > 0)) {
    n++;
    t -= 86400000;
  }
  return n;
}
