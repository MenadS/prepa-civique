import { useSyncExternalStore } from 'react';

/** Thèmes graphiques de la V2. Chaque joueur choisit le sien (enregistré sur son compte et sur l’appareil). */
export type ThemeId = 'auto' | 'bleu-clair' | 'bleu-fonce' | 'bleu-royal' | 'rose' | 'rouge' | 'blanc-ciel' | 'oa' | 'jsk';

export interface ThemeDef {
  id: ThemeId;
  label: string;
  group: 'classique' | 'sport';
  scheme: 'light' | 'dark' | 'auto';
  /** Aperçu : fond, surface, couleur principale, accent */
  swatch: [string, string, string, string];
  note?: string;
}

export const UI_THEMES: ThemeDef[] = [
  { id: 'auto', label: 'Automatique', group: 'classique', scheme: 'auto', swatch: ['#f4f6fb', '#ffffff', '#1f4fa8', '#c8304a'], note: 'Clair ou sombre selon le téléphone' },
  { id: 'bleu-clair', label: 'Bleu clair', group: 'classique', scheme: 'light', swatch: ['#eef5fd', '#ffffff', '#1764b4', '#8cc4f5'] },
  { id: 'bleu-fonce', label: 'Bleu foncé', group: 'classique', scheme: 'dark', swatch: ['#08142a', '#0f2140', '#7cb4ff', '#ffb15c'] },
  { id: 'bleu-royal', label: 'Bleu royal', group: 'classique', scheme: 'light', swatch: ['#f1f3fc', '#ffffff', '#2a3fb0', '#c9971c'] },
  { id: 'rose', label: 'Rose', group: 'classique', scheme: 'light', swatch: ['#fdf2f7', '#ffffff', '#b8326f', '#f08ab8'] },
  { id: 'rouge', label: 'Rouge', group: 'classique', scheme: 'light', swatch: ['#fdf3f2', '#ffffff', '#b3261e', '#ef6c57'] },
  { id: 'blanc-ciel', label: 'Blanc et bleu ciel', group: 'classique', scheme: 'light', swatch: ['#ffffff', '#f6fbff', '#0f6fae', '#a7dcf7'] },
  { id: 'oa', label: 'OA – Olympique Akbou', group: 'sport', scheme: 'light', swatch: ['#f5fbff', '#ffffff', '#0b6aab', '#5bbcf0'], note: 'Blanc et bleu ciel' },
  { id: 'jsk', label: 'JSK – Jeunesse Sportive de Kabylie', group: 'sport', scheme: 'light', swatch: ['#fffbe6', '#ffffff', '#0b7a3b', '#f5cc00'], note: 'Jaune et vert' },
];
export const UI_THEME_BY_ID = Object.fromEntries(UI_THEMES.map((t) => [t.id, t])) as Record<ThemeId, ThemeDef>;
export const isThemeId = (x: unknown): x is ThemeId => typeof x === 'string' && x in UI_THEME_BY_ID;

const KEY = 'prepa-civique-v2:theme';
let profile: string | null = null;
let current: ThemeId = read(null);
const listeners = new Set<() => void>();

function storageKey(p: string | null) {
  return p ? `${KEY}:${p}` : KEY;
}
function read(p: string | null): ThemeId {
  try {
    const v = localStorage.getItem(storageKey(p));
    return isThemeId(v) ? v : 'auto';
  } catch {
    return 'auto';
  }
}

const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

/** Applique le thème courant sur <html> (data-theme et data-scheme) et la couleur de la barre du navigateur. */
export function applyTheme() {
  if (typeof document === 'undefined') return;
  const def = UI_THEME_BY_ID[current];
  const scheme = def.scheme === 'auto' ? (media?.matches ? 'dark' : 'light') : def.scheme;
  const root = document.documentElement;
  if (current === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', current);
  root.setAttribute('data-scheme', scheme);
  const meta = document.querySelector('meta[name="theme-color"]');
  const color = getComputedStyle(root).getPropertyValue(scheme === 'dark' ? '--surface' : '--primary').trim();
  if (meta && color) meta.setAttribute('content', color);
}
media?.addEventListener?.('change', () => current === 'auto' && applyTheme());

/** Le thème suit le joueur connecté (null = invité). */
export function setThemeProfile(p: string | null, fallback?: ThemeId) {
  profile = p;
  let next = read(p);
  if (next === 'auto' && fallback && !hasStored(p)) next = fallback;
  current = next;
  applyTheme();
  listeners.forEach((l) => l());
}
function hasStored(p: string | null) {
  try {
    return localStorage.getItem(storageKey(p)) !== null;
  } catch {
    return false;
  }
}

export function setTheme(id: ThemeId) {
  current = id;
  try {
    localStorage.setItem(storageKey(profile), id);
  } catch {
    /* stockage indisponible */
  }
  applyTheme();
  listeners.forEach((l) => l());
}

export function getTheme(): ThemeId {
  return current;
}

export function useTheme(): ThemeId {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}
