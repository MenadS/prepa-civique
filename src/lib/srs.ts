/** Répétition espacée des flashcards (4 niveaux de maîtrise demandés). */
export type Grade = 0 | 1 | 2 | 3;

export const GRADES: { grade: Grade; label: string; short: string; color: string }[] = [
  { grade: 0, label: 'Je ne connais pas', short: 'Inconnue', color: '#c0392b' },
  { grade: 1, label: 'J’ai des difficultés', short: 'Difficile', color: '#e67e22' },
  { grade: 2, label: 'Je connais partiellement', short: 'Partielle', color: '#c9a227' },
  { grade: 3, label: 'Je maîtrise', short: 'Maîtrisée', color: '#2e7d4f' },
];

export interface CardState {
  g: Grade; // dernier niveau donné
  iv: number; // intervalle en jours
  due: number; // prochaine révision (ms)
  n: number; // nombre de révisions
  last: number; // dernière révision (ms)
}

const DAY = 24 * 3600 * 1000;
const MINUTE = 60 * 1000;

/** Calcule le prochain passage d’une carte selon le niveau choisi. */
export function review(prev: CardState | undefined, grade: Grade, now: number): CardState {
  const iv0 = prev?.iv ?? 0;
  let iv: number;
  let due: number;
  switch (grade) {
    case 0:
      iv = 0;
      due = now + 2 * MINUTE; // revient dans la même séance
      break;
    case 1:
      iv = 1;
      due = now + DAY;
      break;
    case 2:
      iv = Math.max(2, Math.round(iv0 * 1.5));
      due = now + iv * DAY;
      break;
    default:
      iv = Math.max(4, Math.round(iv0 * 2.5));
      due = now + iv * DAY;
  }
  return { g: grade, iv, due, n: (prev?.n ?? 0) + 1, last: now };
}

export function isDue(state: CardState | undefined, now: number): boolean {
  return !!state && state.due <= now;
}
