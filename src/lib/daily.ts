import { CHAPTERS, FLASHCARDS } from '../data/chapters';
import { QUESTIONS } from '../data/questions';
import { THEMES } from '../data/themes';
import { hash, rng, shuffle } from './random';
import type { State } from './store';
import { today } from './store';

export type DailyStep =
  | { kind: 'notions'; title: string; cards: string[] }
  | { kind: 'flashcards'; title: string; cards: string[] }
  | { kind: 'erreurs'; title: string; questions: string[] }
  | { kind: 'revision'; title: string; questions: string[] }
  | { kind: 'test'; title: string; questions: string[] };

export const DAILY_PLANS = {
  15: { notions: 3, cards: 8, wrong: 4, seen: 3, test: 5 },
  20: { notions: 4, cards: 10, wrong: 5, seen: 4, test: 6 },
  30: { notions: 6, cards: 15, wrong: 8, seen: 5, test: 8 },
} as const;

/** Compose la séance du jour (15, 20 ou 30 minutes) à partir de la progression enregistrée. */
export function buildDaily(state: State, minutes: 15 | 20 | 30, now = Date.now()): DailyStep[] {
  const plan = DAILY_PLANS[minutes];
  const random = rng(hash(today(now)));

  // 1. Nouvelles notions : cartes jamais vues, dans l’ordre des chapitres.
  const unseen = FLASHCARDS.filter((c) => !state.cards[c.id]);
  const notions = unseen.slice(0, plan.notions).map((c) => c.id);
  const notionChapters = new Set(unseen.slice(0, plan.notions).map((c) => c.chapter));

  // 2. Flashcards à revoir : échues d’abord, puis les moins bien maîtrisées.
  const seenCards = FLASHCARDS.filter((c) => state.cards[c.id]);
  const due = seenCards.filter((c) => state.cards[c.id].due <= now).sort((a, b) => state.cards[a.id].due - state.cards[b.id].due);
  const weak = seenCards.filter((c) => state.cards[c.id].due > now && state.cards[c.id].g <= 1).sort((a, b) => state.cards[a.id].g - state.cards[b.id].g);
  const cards = [...due, ...weak].slice(0, plan.cards).map((c) => c.id);

  // 3. Questions précédemment ratées (les plus récentes d’abord).
  const wrong = QUESTIONS.filter((q) => state.q[q.id]?.lw)
    .sort((a, b) => state.q[b.id].t - state.q[a.id].t)
    .slice(0, plan.wrong)
    .map((q) => q.id);

  // 4. Questions déjà réussies, revues après le plus long délai.
  const seen = QUESTIONS.filter((q) => state.q[q.id] && !state.q[q.id].lw)
    .sort((a, b) => state.q[a.id].t - state.q[b.id].t)
    .slice(0, plan.seen)
    .map((q) => q.id);

  // 5. Mini-test de validation : questions nouvelles, liées aux notions du jour puis réparties entre les thèmes.
  const fresh = QUESTIONS.filter((q) => !state.q[q.id] && !wrong.includes(q.id));
  const linked = shuffle(
    fresh.filter((q) => notionChapters.has(q.chapter)),
    random,
  );
  const test: string[] = linked.slice(0, Math.ceil(plan.test / 2)).map((q) => q.id);
  const byTheme = THEMES.map((t) =>
    shuffle(
      fresh.filter((q) => q.theme === t.id && !test.includes(q.id)),
      random,
    ),
  );
  let i = 0;
  while (test.length < plan.test && byTheme.some((l) => l.length)) {
    const list = byTheme[i++ % byTheme.length];
    const q = list.shift();
    if (q) test.push(q.id);
  }
  if (test.length < plan.test) {
    // Tout a déjà été vu : on reprend des questions au hasard.
    for (const q of shuffle(QUESTIONS, random)) {
      if (test.length >= plan.test) break;
      if (!test.includes(q.id) && !wrong.includes(q.id) && !seen.includes(q.id)) test.push(q.id);
    }
  }

  const steps: DailyStep[] = [];
  if (notions.length) steps.push({ kind: 'notions', title: 'Nouvelles notions', cards: notions });
  if (cards.length) steps.push({ kind: 'flashcards', title: 'Flashcards à revoir', cards });
  if (wrong.length) steps.push({ kind: 'erreurs', title: 'Vos erreurs récentes', questions: wrong });
  if (seen.length) steps.push({ kind: 'revision', title: 'Questions déjà étudiées', questions: seen });
  steps.push({ kind: 'test', title: 'Mini-test de validation', questions: test });
  return steps;
}

export function chapterOfCard(id: string) {
  return CHAPTERS.find((c) => id.startsWith(c.id + '#'));
}
