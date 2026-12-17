// Contenus des jeux de la V2, tirés UNIQUEMENT des contenus vérifiés de l’application
// (questions officielles et du Livret, définitions « À retenir », frise chronologique) : rien n’est inventé.
import { FLASHCARDS, type Flashcard } from '../data/chapters';
import { QUESTIONS, QUESTION_BY_ID } from '../data/questions';
import { EVENTS, EVENT_BY_ID } from '../data/timeline';
import type { Question, ThemeId } from '../data/types';
import { hash, rng, shuffle } from '../lib/random';

export type Kind = 'challenge' | 'battle' | 'collective' | 'vf' | 'devine' | 'associer' | 'rapide' | 'daily';
export type Difficulty = 'facile' | 'moyen' | 'difficile' | 'mixte';

/** Une question d’une session. `ans` = bonne réponse attendue (vérifiée par les règles du serveur). */
export type Item =
  | { t: 'qcm'; ref: string; o: number[]; ans: number }
  | { t: 'vf'; ref: string; k: number; ans: number }
  | { t: 'devine'; ref: string; opts: string[]; ans: number }
  | { t: 'asso'; set: 'dates' | 'defs'; pairs: string[]; o: number[]; ans: number[] };

export type Choice = number | number[];

export const DIFFICULTIES: { id: Difficulty; label: string; text: string }[] = [
  { id: 'facile', label: 'Facile', text: 'Questions de la liste officielle' },
  { id: 'moyen', label: 'Moyen', text: 'Questions officielles et du Livret' },
  { id: 'difficile', label: 'Difficile', text: 'Avec mises en situation, temps réduit' },
  { id: 'mixte', label: 'Mixte', text: 'Toutes les questions' },
];

/* ——— Sources ——— */

/** Définitions « À retenir » utilisables pour « Devine le terme » et « Associer » (une par terme). */
export const DEFINITIONS: Flashcard[] = (() => {
  const seen = new Set<string>();
  return FLASHCARDS.filter((f) => {
    if (f.kind !== 'definition') return false;
    const key = f.front.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();
const DEF_BY_ID: Record<string, Flashcard> = Object.fromEntries(DEFINITIONS.map((d) => [d.id, d]));

/** Événements datés précisément (une année) pour « Associer » : dates ↔ événements. */
export const DATED_EVENTS = EVENTS.filter((e) => /\b\d{4}\b/.test(e.date));

export function questionPool(themes: ThemeId[], difficulty: Difficulty, opts: { situations?: boolean } = {}): Question[] {
  const inTheme = (q: Question) => !themes.length || themes.includes(q.theme);
  const withSituations = opts.situations ?? (difficulty === 'difficile' || difficulty === 'mixte');
  return QUESTIONS.filter((q) => {
    if (!inTheme(q)) return false;
    if (q.type === 'situation') return withSituations;
    if (difficulty === 'facile') return q.source === 'officielle';
    return true;
  });
}

/* ——— Générateurs (déterministes : même graine → mêmes questions) ——— */

export function qcmItems(pool: Question[], count: number, seed: string): Item[] {
  const r = rng(hash(seed));
  return shuffle(pool, r)
    .slice(0, count)
    .map((q) => ({ t: 'qcm' as const, ref: q.id, o: shuffle([0, 1, 2, 3], r), ans: 0 }));
}

/** Vrai ou faux : la question et UNE proposition — la bonne (vrai) ou une des fausses (faux). */
export function vfItems(pool: Question[], count: number, seed: string): Item[] {
  const r = rng(hash(seed));
  return shuffle(pool, r)
    .slice(0, count)
    .map((q, i) => {
      const truthy = (i + Math.floor(r() * 2)) % 2 === 0;
      const k = truthy ? 0 : 1 + Math.floor(r() * 3);
      return { t: 'vf' as const, ref: q.id, k, ans: k === 0 ? 0 : 1 };
    });
}

export function devineItems(count: number, seed: string): Item[] {
  const r = rng(hash(seed));
  return shuffle(DEFINITIONS, r)
    .slice(0, count)
    .map((d) => {
      const others = shuffle(
        DEFINITIONS.filter((x) => x.id !== d.id),
        r,
      ).slice(0, 3);
      const opts = shuffle([d, ...others], r).map((x) => x.id);
      return { t: 'devine' as const, ref: d.id, opts, ans: opts.indexOf(d.id) };
    });
}

export function assoItems(rounds: number, seed: string, set?: 'dates' | 'defs'): Item[] {
  const r = rng(hash(seed));
  const items: Item[] = [];
  const usedEvents = new Set<string>();
  const usedDefs = new Set<string>();
  for (let n = 0; n < rounds; n++) {
    const kind = set ?? (n % 2 === 0 ? 'dates' : 'defs');
    let pairs: string[] = [];
    if (kind === 'dates') {
      const years = new Set<number>();
      for (const e of shuffle(DATED_EVENTS, r)) {
        if (usedEvents.has(e.id) || years.has(e.year)) continue;
        years.add(e.year);
        pairs.push(e.id);
        if (pairs.length === 4) break;
      }
      pairs.forEach((id) => usedEvents.add(id));
    } else {
      pairs = shuffle(
        DEFINITIONS.filter((d) => !usedDefs.has(d.id)),
        r,
      )
        .slice(0, 4)
        .map((d) => d.id);
      pairs.forEach((id) => usedDefs.add(id));
    }
    if (pairs.length < 4) break;
    // o[position à droite] = index de la paire ; ans[i] = position à droite de la bonne réponse de la paire i.
    const o = shuffle([0, 1, 2, 3], r);
    const ans = [0, 1, 2, 3].map((i) => o.indexOf(i));
    items.push({ t: 'asso', set: kind, pairs, o, ans });
  }
  return items;
}

/** Défi du jour : 5 « vocabulaire » (devine le terme), 5 questions de connaissances, 1 association, 1 mise en situation. */
export function dailyItems(day: string): Item[] {
  const seed = `daily|${day}`;
  const knowledge = QUESTIONS.filter((q) => q.type === 'connaissance');
  const situations = QUESTIONS.filter((q) => q.type === 'situation');
  return [
    ...devineItems(5, seed + '|voc'),
    ...qcmItems(knowledge, 5, seed + '|qcm'),
    ...assoItems(1, seed + '|asso', 'dates'),
    ...qcmItems(situations, 1, seed + '|sit'),
  ];
}

export interface GenConfig {
  themes: ThemeId[];
  count: number;
  difficulty: Difficulty;
}

export function itemsFor(kind: Kind, cfg: GenConfig, seed: string): Item[] {
  const count = Math.max(1, Math.min(cfg.count, 40));
  switch (kind) {
    case 'vf':
      return vfItems(questionPool(cfg.themes, cfg.difficulty, { situations: false }), count, seed);
    case 'devine':
      return devineItems(count, seed);
    case 'associer':
      return assoItems(Math.min(count, 8), seed);
    case 'rapide':
      return qcmItems(questionPool(cfg.themes, cfg.difficulty, { situations: false }), count, seed);
    case 'daily':
      return dailyItems(seed);
    default:
      return qcmItems(questionPool(cfg.themes, cfg.difficulty), count, seed);
  }
}

/* ——— Affichage ——— */

export interface ItemView {
  kindLabel: string;
  prompt: string;
  sub?: string;
  /** Propositions dans l’ordre d’affichage, avec la valeur à enregistrer si on la choisit. */
  options: { label: string; value: number }[];
  /** Bonne réponse (texte) et explication, montrées après correction. */
  answer: string;
  explanation?: string;
  pages?: number[];
  chapter?: string;
  question?: Question;
}

function maskTerm(text: string, term: string): string {
  const word = term.replace(/\s*\(.*\)\s*/g, '').trim();
  if (word.length < 4) return text;
  const re = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return text.replace(re, '……');
}

export function viewOf(item: Item): ItemView {
  if (item.t === 'qcm') {
    const q = QUESTION_BY_ID[item.ref];
    return {
      kindLabel: q.type === 'situation' ? 'Mise en situation' : 'Question de connaissances',
      prompt: q.question,
      options: item.o.map((idx) => ({ label: q.choices[idx], value: idx })),
      answer: q.choices[0],
      explanation: q.explanation,
      pages: q.pages,
      chapter: q.chapter,
      question: q,
    };
  }
  if (item.t === 'vf') {
    const q = QUESTION_BY_ID[item.ref];
    return {
      kindLabel: 'Vrai ou faux ?',
      prompt: q.question,
      sub: `Réponse proposée : « ${q.choices[item.k]} »`,
      options: [
        { label: 'Vrai', value: 0 },
        { label: 'Faux', value: 1 },
      ],
      answer: item.ans === 0 ? 'Vrai' : `Faux — la bonne réponse est « ${q.choices[0]} »`,
      explanation: q.explanation,
      pages: q.pages,
      chapter: q.chapter,
      question: q,
    };
  }
  if (item.t === 'devine') {
    const d = DEF_BY_ID[item.ref];
    return {
      kindLabel: 'Devine le terme',
      prompt: maskTerm(d.back, d.front),
      sub: 'Quel terme correspond à cette définition ?',
      options: item.opts.map((id, i) => ({ label: DEF_BY_ID[id]?.front ?? id, value: i })),
      answer: d.front,
      explanation: d.more,
      pages: [d.p],
      chapter: d.chapter,
    };
  }
  const left = item.pairs.map((id) => assoLeft(item.set, id));
  return {
    kindLabel: item.set === 'dates' ? 'Associer : dates et événements' : 'Associer : termes et définitions',
    prompt: item.set === 'dates' ? 'Reliez chaque date à son événement.' : 'Reliez chaque terme à sa définition.',
    options: [],
    answer: left.map((l, i) => `${l} → ${assoRight(item.set, item.pairs[i])}`).join(' · '),
  };
}

export function assoLeft(set: 'dates' | 'defs', id: string): string {
  return set === 'dates' ? EVENT_BY_ID[id]?.date ?? id : DEF_BY_ID[id]?.front ?? id;
}
export function assoRight(set: 'dates' | 'defs', id: string): string {
  return set === 'dates' ? EVENT_BY_ID[id]?.title ?? id : DEF_BY_ID[id]?.back ?? id;
}
export function assoPages(set: 'dates' | 'defs', id: string): number[] {
  return set === 'dates' ? EVENT_BY_ID[id]?.p ?? [] : DEF_BY_ID[id] ? [DEF_BY_ID[id].p] : [];
}

export function sameChoice(a: Choice | null | undefined, b: Choice): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => x === b[i]);
  return a === b;
}

/** Nombre de bonnes associations (crédit partiel) ou 1/0 pour une question simple. */
export function partCorrect(item: Item, choice: Choice | null | undefined): number {
  if (item.t === 'asso') {
    if (!Array.isArray(choice)) return 0;
    return item.ans.reduce((n, a, i) => n + (choice[i] === a ? 1 : 0), 0) / item.ans.length;
  }
  return choice === item.ans ? 1 : 0;
}
