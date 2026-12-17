/**
 * Synchronisation de la progression entre appareils, sans compte ni e-mail.
 *
 * - L’utilisateur crée un code (12 caractères, ex. K7QF-M2XP-9TDA) et le saisit sur ses autres appareils.
 * - La progression est stockée dans Cloud Firestore, dans le document progressions/<SHA-256 du code> :
 *   le code lui-même n’est jamais envoyé, et sans le code on ne peut ni lire ni lister les progressions.
 * - Chaque synchronisation lit la version en ligne, la fusionne avec celle de l’appareil (rien n’est perdu),
 *   puis écrit le résultat. Une écriture concurrente est détectée (précondition updateTime) et rejouée.
 */
import { useSyncExternalStore } from 'react';
import { SYNC_CONFIG } from './syncConfig';
import { actions, getState, subscribe, type State } from './store';

export type Syncable = Pick<State, 'cards' | 'q' | 'exams' | 'days' | 'read'>;

export interface SyncStatus {
  code: string | null;
  phase: 'off' | 'syncing' | 'ok' | 'error' | 'offline';
  last: number | null;
  error?: string;
}

const KEY = 'prepa-civique-v2:sync'; // V2 : distinct du code de la V1
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // base 32 de Crockford (sans I, L, O, U)
const CODE_LENGTH = 12;

export const syncConfigured = !!(SYNC_CONFIG.projectId && SYNC_CONFIG.apiKey);

/* ——— Code de synchronisation ——— */

export function generateCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const bytes = random(CODE_LENGTH);
  let raw = '';
  for (const b of bytes) raw += ALPHABET[b & 31];
  return formatCode(raw);
}

/** Met un code saisi sous forme canonique (majuscules, confusions O/0 et I/L/1 corrigées) ; null s’il est invalide. */
export function normalizeCode(input: string): string | null {
  const raw = input
    .toUpperCase()
    .replace(/[\s\-_.]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
  if (raw.length !== CODE_LENGTH) return null;
  for (const ch of raw) if (!ALPHABET.includes(ch)) return null;
  return formatCode(raw);
}

function formatCode(raw: string): string {
  return raw.match(/.{1,4}/g)!.join('-');
}

async function docId(code: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`prepa-civique:${code}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/* ——— Fusion de deux progressions ——— */

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);

/** Ne garde que les champs synchronisés, avec des types sûrs (données reçues d’Internet). */
export function pickSyncable(s: Partial<Syncable> | null | undefined): Syncable {
  return {
    cards: isObj(s?.cards) ? (s!.cards as Syncable['cards']) : {},
    q: isObj(s?.q) ? (s!.q as Syncable['q']) : {},
    exams: Array.isArray(s?.exams) ? s!.exams.filter((e) => isObj(e) && typeof e.id === 'string') : [],
    days: isObj(s?.days) ? (s!.days as Syncable['days']) : {},
    read: isObj(s?.read) ? (s!.read as Syncable['read']) : {},
  };
}

function mergeRecord<T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> {
  const out: Record<string, T> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? pick(out[k], v) : v;
  return out;
}

/**
 * Fusion déterministe et sans perte :
 * - flashcard : la révision la plus récente ;
 * - question : la statistique la plus récente (elle inclut l’historique déjà synchronisé) ;
 * - examens : réunion (par identifiant) ;
 * - journées : maximum des compteurs ;
 * - fiches lues : réunion (première date de lecture).
 */
export function mergeStates(a: Syncable, b: Syncable): Syncable {
  const exams = new Map(a.exams.map((e) => [e.id, e]));
  for (const e of b.exams) if (!exams.has(e.id)) exams.set(e.id, e);
  return {
    cards: mergeRecord(a.cards, b.cards, (x, y) => ((y.last ?? 0) > (x.last ?? 0) ? y : x)),
    q: mergeRecord(a.q, b.q, (x, y) => ((y.t ?? 0) > (x.t ?? 0) || ((y.t ?? 0) === (x.t ?? 0) && (y.s ?? 0) > (x.s ?? 0)) ? y : x)),
    exams: [...exams.values()].sort((x, y) => x.date - y.date),
    days: mergeRecord(a.days, b.days, (x, y) => ({ q: Math.max(x.q ?? 0, y.q ?? 0), f: Math.max(x.f ?? 0, y.f ?? 0), s: x.s || y.s || undefined })),
    read: mergeRecord(a.read, b.read, (x, y) => Math.min(x, y)),
  };
}

/** JSON à clés triées : deux progressions identiques donnent le même texte. */
export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (isObj(value)) {
    return `{${Object.keys(value)
      .filter((k) => value[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

/* ——— Accès à Firestore (API REST, sans bibliothèque) ——— */

interface RemoteDoc {
  data: Syncable;
  updateTime: string;
}

function docUrl(id: string, extra = ''): string {
  const { projectId, apiKey } = SYNC_CONFIG;
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/progressions/${id}?key=${encodeURIComponent(apiKey)}${extra}`;
}

async function readRemote(id: string): Promise<RemoteDoc | null> {
  const res = await fetch(docUrl(id), { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`lecture ${res.status}`);
  const doc = (await res.json()) as { fields?: { data?: { stringValue?: string } }; updateTime: string };
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(doc.fields?.data?.stringValue ?? 'null');
  } catch {
    parsed = null;
  }
  return { data: pickSyncable(parsed as Partial<Syncable>), updateTime: doc.updateTime };
}

/** Écrit la progression ; renvoie false si un autre appareil a écrit entre-temps. */
async function writeRemote(id: string, data: Syncable, updateTime: string | null): Promise<boolean> {
  const precondition = updateTime ? `&currentDocument.updateTime=${encodeURIComponent(updateTime)}` : '&currentDocument.exists=false';
  const res = await fetch(docUrl(id, precondition), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        v: { integerValue: '1' },
        updated: { integerValue: String(Date.now()) },
        data: { stringValue: JSON.stringify(data) },
      },
    }),
  });
  if (res.ok) return true;
  if (res.status === 400 || res.status === 409) {
    const body = await res.text();
    if (/FAILED_PRECONDITION|ALREADY_EXISTS/.test(body)) return false;
  }
  throw new Error(`écriture ${res.status}`);
}

/* ——— État de la synchronisation ——— */

function loadStatus(): SyncStatus {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { code?: string; last?: number } | null;
    if (saved?.code && normalizeCode(saved.code)) return { code: normalizeCode(saved.code), phase: 'ok', last: saved.last ?? null };
  } catch {
    /* rien */
  }
  return { code: null, phase: 'off', last: null };
}

let status: SyncStatus = loadStatus();
const statusListeners = new Set<() => void>();

function setStatus(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch };
  try {
    if (status.code) localStorage.setItem(KEY, JSON.stringify({ code: status.code, last: status.last }));
    else localStorage.removeItem(KEY);
  } catch {
    /* stockage indisponible */
  }
  statusListeners.forEach((l) => l());
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (cb) => {
      statusListeners.add(cb);
      return () => statusListeners.delete(cb);
    },
    () => status,
  );
}

/* ——— Moteur ——— */

let running: Promise<void> | null = null;
let again = false;
let applying = false;

// Quand un joueur est connecté, sa progression suit son compte : le code de synchronisation est mis en pause.
let paused = false;
export function setSyncPaused(value: boolean) {
  paused = value;
  if (!value && status.code) void syncNow();
}

export function syncNow(): Promise<void> {
  if (!syncConfigured || !status.code || paused) return Promise.resolve();
  if (running) {
    again = true;
    return running;
  }
  running = run().finally(() => {
    running = null;
    if (again) {
      again = false;
      void syncNow();
    }
  });
  return running;
}

async function run() {
  const code = status.code!;
  setStatus({ phase: 'syncing', error: undefined });
  try {
    const id = await docId(code);
    for (let attempt = 0; attempt < 4; attempt++) {
      const remote = await readRemote(id);
      if (status.code !== code) return; // synchronisation désactivée entre-temps
      const local = pickSyncable(getState());
      const merged = remote ? mergeStates(local, remote.data) : local;
      const mergedText = stableStringify(merged);
      if (mergedText !== stableStringify(local)) {
        applying = true;
        try {
          actions.applySynced(merged);
        } finally {
          applying = false;
        }
      }
      if (remote && mergedText === stableStringify(remote.data)) break;
      if (await writeRemote(id, merged, remote?.updateTime ?? null)) break;
    }
    setStatus({ phase: 'ok', last: Date.now() });
  } catch (e) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    setStatus({ phase: offline ? 'offline' : 'error', error: e instanceof Error ? e.message : String(e) });
  }
}

/** Active la synchronisation avec un code (nouveau ou déjà utilisé sur un autre appareil). */
export function enableSync(code: string): Promise<void> {
  setStatus({ code, phase: 'syncing', last: null });
  return syncNow();
}

/** Arrête la synchronisation sur cet appareil (la progression locale et celle en ligne sont conservées). */
export function disableSync() {
  setStatus({ code: null, phase: 'off', last: null, error: undefined });
}

let timer: ReturnType<typeof setTimeout> | undefined;
let started = false;

/** Synchronise au démarrage, au retour sur l’application, au retour du réseau et quelques secondes après chaque progrès. */
export function startSync() {
  if (started || !syncConfigured || typeof window === 'undefined') return;
  started = true;
  subscribe(() => {
    if (applying || !status.code) return;
    clearTimeout(timer);
    timer = setTimeout(() => void syncNow(), 4000);
  });
  document.addEventListener('visibilitychange', () => {
    if (status.code) void syncNow();
  });
  window.addEventListener('online', () => void syncNow());
  void syncNow();
}
