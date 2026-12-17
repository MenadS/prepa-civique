import { useSyncExternalStore } from 'react';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import { setProfile } from '../lib/store';
import { setSyncPaused } from '../lib/sync';
import { setThemeProfile } from '../lib/theme';
import { auth } from './firebase';
import { PLAYER_BY_ID, emailOf, idOfEmail, type PlayerDef } from './players';

export interface Me {
  id: string;
  def: PlayerDef;
  uid: string;
}

/** undefined = vérification en cours ; null = personne de connecté. */
let me: Me | null | undefined;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

let started = false;
export function startAuth() {
  if (started) return;
  started = true;
  onAuthStateChanged(auth, (user) => {
    const id = idOfEmail(user?.email);
    if (user && !id) {
      // Compte inconnu de l’application : on le déconnecte.
      void signOut(auth);
      return;
    }
    me = user && id ? { id, def: PLAYER_BY_ID[id], uid: user.uid } : null;
    setProfile(me?.id ?? null);
    setSyncPaused(!!me);
    setThemeProfile(me?.id ?? null, me?.def.theme);
    notify();
  });
}

export function getMe(): Me | null | undefined {
  return me;
}

export function useMe(): Me | null | undefined {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => me,
  );
}

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Mot de passe incorrect.',
  'auth/wrong-password': 'Mot de passe incorrect.',
  'auth/invalid-login-credentials': 'Mot de passe incorrect.',
  'auth/user-not-found': 'Ce compte n’existe pas encore : voir le guide « Créer les comptes ».',
  'auth/too-many-requests': 'Trop d’essais. Patientez quelques minutes puis réessayez.',
  'auth/network-request-failed': 'Pas de connexion Internet. Vérifiez le réseau puis réessayez.',
  'auth/weak-password': 'Mot de passe trop court : au moins 6 caractères.',
  'auth/requires-recent-login': 'Reconnectez-vous puis réessayez.',
  'auth/operation-not-allowed': 'La connexion par mot de passe n’est pas activée dans Firebase (voir le guide).',
  'auth/configuration-not-found': 'Firebase Authentication n’est pas encore activé (voir le guide).',
};
export function authMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  return MESSAGES[code] ?? `Connexion impossible (${code || String(e)}).`;
}

export async function login(id: string, password: string) {
  await signInWithEmailAndPassword(auth, emailOf(id), password);
}

export async function logout() {
  await signOut(auth);
}

export async function changePassword(current: string, next: string) {
  const user = auth.currentUser;
  if (!user?.email) throw new Error('Non connecté');
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
  await updatePassword(user, next);
}

export function subscribeMe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
