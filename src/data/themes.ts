import type { Theme, ThemeId } from './types';

// Répartition des 40 questions de l'examen civique (mention naturalisation),
// d'après l'arrêté du 10 octobre 2025 relatif au programme, aux épreuves et aux modalités d'organisation de l'examen civique.
// Total : 28 questions de connaissance + 12 mises en situation = 40 questions.
export const THEMES: Theme[] = [
  {
    id: 'pvr',
    label: 'Principes et valeurs de la République',
    short: 'Principes et valeurs',
    color: '#2f4fa2',
    icon: '⚖️',
    pages: [5, 14],
    subThemes: [
      { id: 'devise-symboles', label: 'Devise et symboles de la République', quota: 3 },
      { id: 'laicite', label: 'Laïcité', quota: 2 },
      { id: 'situation', label: 'Mises en situation', quota: 6, situation: true },
    ],
  },
  {
    id: 'sip',
    label: 'Système institutionnel et politique',
    short: 'Institutions',
    color: '#0f7c8c',
    icon: '🏛️',
    pages: [15, 23],
    subThemes: [
      { id: 'democratie-vote', label: 'Démocratie et droit de vote', quota: 3 },
      { id: 'organisation', label: 'Organisation de la République française', quota: 2 },
      { id: 'europe', label: 'Institutions européennes', quota: 1 },
    ],
  },
  {
    id: 'dd',
    label: 'Droits et devoirs',
    short: 'Droits et devoirs',
    color: '#9b3d8a',
    icon: '🤝',
    pages: [24, 36],
    subThemes: [
      { id: 'droits', label: 'Droits fondamentaux', quota: 2 },
      { id: 'devoirs', label: 'Obligations et devoirs', quota: 3 },
      { id: 'situation', label: 'Mises en situation', quota: 6, situation: true },
    ],
  },
  {
    id: 'hgc',
    label: 'Histoire, géographie et culture',
    short: 'Histoire-géo-culture',
    color: '#b5651d',
    icon: '🗺️',
    pages: [37, 60],
    subThemes: [
      { id: 'histoire', label: 'Principales périodes et personnages', quota: 3 },
      { id: 'geographie', label: 'Territoires et géographie', quota: 3 },
      { id: 'patrimoine', label: 'Patrimoine français', quota: 2 },
    ],
  },
  {
    id: 'vsf',
    label: 'Vivre dans la société française',
    short: 'Vivre en France',
    color: '#2e7d4f',
    icon: '🏠',
    pages: [61, 76],
    subThemes: [
      { id: 'residence', label: "S'installer et résider en France", quota: 1 },
      { id: 'sante', label: "L'accès aux soins", quota: 1 },
      { id: 'travail', label: 'Travailler en France', quota: 1 },
      { id: 'famille-ecole', label: 'Autorité parentale et système éducatif', quota: 1 },
    ],
  },
];

export const THEME_BY_ID: Record<ThemeId, Theme> = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<
  ThemeId,
  Theme
>;

export const EXAM_RULES = {
  questions: 40,
  connaissance: 28,
  situation: 12,
  minutes: 45,
  choices: 4,
  passScore: 32,
  passPercent: 80,
} as const;

export function subThemeLabel(theme: ThemeId, sub: string): string {
  return THEME_BY_ID[theme].subThemes.find((s) => s.id === sub)?.label ?? sub;
}
