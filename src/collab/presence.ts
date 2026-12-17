import { useEffect, useState, useSyncExternalStore } from 'react';
import { collection, doc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';
import { getTheme } from '../lib/theme';
import { db } from './firebase';
import { PLAYER_BY_ID } from './players';

/** Profil public d’un joueur, tel que vu par les autres. */
export interface PlayerState {
  id: string;
  name: string;
  theme: string;
  lastSeen: number | null;
  online: boolean;
  activity: string;
}

const ONLINE_MS = 90_000;
const BEAT_MS = 30_000;

let players: Record<string, PlayerState> = {};
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/* ——— Heure du serveur : décalage estimé à chaque battement de présence ——— */
let offset = 0;
let sentAt = 0;
export const serverNow = () => Date.now() + offset;

let meId: string | null = null;
let activity = '';
let beat: ReturnType<typeof setInterval> | undefined;
let unsub: Unsubscribe | undefined;

async function write(online: boolean) {
  if (!meId) return;
  sentAt = Date.now();
  try {
    await setDoc(doc(db, 'players', meId), {
      name: PLAYER_BY_ID[meId]?.short ?? meId,
      theme: getTheme(),
      lastSeen: serverTimestamp(),
      online,
      activity: activity.slice(0, 80),
    });
  } catch {
    /* hors connexion : l’écriture est rejouée par Firestore au retour du réseau */
  }
}

const visible = () => typeof document === 'undefined' || document.visibilityState === 'visible';
const onVisibility = () => void write(visible());
const onHide = () => void write(false);

/** Démarre la présence du joueur connecté et l’écoute des autres joueurs. */
export function startPresence(id: string) {
  stopPresence();
  meId = id;
  unsub = onSnapshot(collection(db, 'players'), (snap) => {
    const next: Record<string, PlayerState> = {};
    snap.forEach((d) => {
      const x = d.data({ serverTimestamps: 'estimate' });
      const lastSeen = x.lastSeen?.toMillis?.() ?? null;
      next[d.id] = { id: d.id, name: x.name ?? d.id, theme: x.theme ?? 'auto', lastSeen, online: !!x.online, activity: x.activity ?? '' };
      // Écho de notre propre battement, confirmé par le serveur : on recale l’horloge.
      if (d.id === meId && !d.metadata.hasPendingWrites && lastSeen && sentAt) {
        const mid = sentAt + (Date.now() - sentAt) / 2;
        if (Date.now() - sentAt < 10_000) offset = lastSeen - mid;
        sentAt = 0;
      }
    });
    players = next;
    notify();
  });
  void write(visible());
  beat = setInterval(() => visible() && void write(true), BEAT_MS);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onHide);
}

export function stopPresence() {
  if (meId) void write(false);
  meId = null;
  clearInterval(beat);
  unsub?.();
  unsub = undefined;
  players = {};
  document.removeEventListener('visibilitychange', onVisibility);
  window.removeEventListener('pagehide', onHide);
  notify();
}

/** Ce que fait le joueur (affiché à l’autre) : « Quiz Battle en cours », « Révise les flashcards »… */
export function setActivity(text: string) {
  if (text === activity) return;
  activity = text;
  void write(visible());
}

export function refreshPresence() {
  void write(visible());
}

export function isOnline(p: PlayerState | undefined, now = serverNow()): boolean {
  return !!p && p.online && p.lastSeen !== null && now - p.lastSeen < ONLINE_MS;
}

export function usePlayers(): Record<string, PlayerState> {
  const value = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => players,
  );
  // Rafraîchit l’affichage « en ligne » même sans nouvel événement.
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 15_000);
    return () => clearInterval(t);
  }, []);
  return value;
}

/** Met à jour l’activité affichée tant que l’écran est ouvert. */
export function useActivity(text: string | null) {
  useEffect(() => {
    if (text === null) return;
    setActivity(text);
    return () => setActivity('');
  }, [text]);
}
