import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  type FirestoreSettings,
} from 'firebase/firestore';
import { SYNC_CONFIG } from '../lib/syncConfig';

// Backend partagé de la V2 : Firebase (offre gratuite Spark) — Authentication + Firestore en temps réel.
// Pour les tests, VITE_FIREBASE_EMULATOR=127.0.0.1 branche l’application sur l’émulateur local.
const emulator = (import.meta.env.VITE_FIREBASE_EMULATOR as string | undefined) || '';
export const usingEmulator = !!emulator;
export const projectId = emulator ? 'demo-prepa' : SYNC_CONFIG.projectId;

export const app = initializeApp({ apiKey: SYNC_CONFIG.apiKey, projectId, authDomain: `${projectId}.firebaseapp.com` }, 'prepa-civique-v2');
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });

function settings(): FirestoreSettings {
  // Cache local persistant : l’application garde les données et met les écritures en file d’attente hors connexion.
  try {
    return { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }), ignoreUndefinedProperties: true };
  } catch {
    return { localCache: memoryLocalCache(), ignoreUndefinedProperties: true };
  }
}
export const db = initializeFirestore(app, settings());

if (emulator) {
  connectAuthEmulator(auth, `http://${emulator}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, emulator, 8080);
}
