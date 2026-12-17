// Tests des règles de sécurité Firestore (V1 + V2) sur l’émulateur Firebase.
// Lancement : npm run test:rules   (démarre l’émulateur Firestore, exécute ce fichier, l’arrête)
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { Timestamp, doc, getDoc, getDocs, collection, query, where, serverTimestamp, setDoc, updateDoc, type Firestore } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

let env: RulesTestEnvironment;
const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:8080').split(':');

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host, port: Number(port) },
  });
});
afterAll(async () => env?.cleanup());
beforeEach(async () => env.clearFirestore());

const as = (who: 'oa' | 'jsk' | 'zed'): Firestore => env.authenticatedContext(`uid-${who}`, { email: `${who}@joueurs.invalid` }).firestore() as unknown as Firestore;
const anon = () => env.unauthenticatedContext().firestore() as unknown as Firestore;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const inDays = (d: number) => Timestamp.fromMillis(Date.now() + d * 86400000);

function session(over: Record<string, unknown> = {}) {
  return {
    kind: 'battle',
    mode: 'step',
    title: 'Quiz Battle',
    host: 'oa',
    players: ['oa', 'jsk'],
    createdAt: serverTimestamp(),
    expiresAt: inDays(1),
    config: { sec: 20, total: 0, answerMode: 'solo', themes: [], count: 2 },
    items: [
      { t: 'qcm', ref: 'q1', ans: 0 },
      { t: 'qcm', ref: 'q2', ans: 0 },
    ],
    status: 'invited',
    ready: {},
    current: 0,
    qStart: null,
    startedAt: null,
    proposal: null,
    endedAt: null,
    ...over,
  };
}
const answer = (p: string, i: number, choice: unknown, correct: boolean, by = p) => ({ p, by, i, choice, correct, at: serverTimestamp() });

async function seedRunning(over: Record<string, unknown> = {}, sid = 's1') {
  await assertSucceeds(setDoc(doc(as('oa'), 'sessions', sid), session(over)));
  const mode = (over.mode as string) ?? 'step';
  await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', sid), { status: mode === 'async' ? 'running' : 'lobby' }));
  if (mode !== 'async') {
    await assertSucceeds(updateDoc(doc(as('oa'), 'sessions', sid), { ready: { oa: true } }));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', sid), { status: 'running', ready: { oa: true, jsk: true }, current: 0, qStart: serverTimestamp(), startedAt: serverTimestamp() }));
  }
}

describe('V1 : synchronisation par code (inchangée)', () => {
  const id = 'a'.repeat(64);
  it('écrit et lit un document de progression avec un identifiant valide', async () => {
    await assertSucceeds(setDoc(doc(anon(), 'progressions', id), { v: 1, updated: 1, data: '{}' }));
    await assertSucceeds(getDoc(doc(anon(), 'progressions', id)));
  });
  it('refuse la liste et les identifiants invalides', async () => {
    await assertFails(getDocs(collection(anon(), 'progressions')));
    await assertFails(setDoc(doc(anon(), 'progressions', 'abc'), { v: 1, updated: 1, data: '{}' }));
  });
});

describe('Joueurs', () => {
  const profile = { name: 'OA', theme: 'oa', lastSeen: serverTimestamp(), online: true, activity: '' };
  it('un joueur écrit son propre profil, pas celui de l’autre', async () => {
    await assertSucceeds(setDoc(doc(as('oa'), 'players', 'oa'), profile));
    await assertFails(setDoc(doc(as('oa'), 'players', 'jsk'), profile));
    await assertSucceeds(getDoc(doc(as('jsk'), 'players', 'oa')));
  });
  it('refuse un compte non autorisé et un visiteur non connecté', async () => {
    await assertFails(setDoc(doc(as('zed'), 'players', 'zed'), profile));
    await assertFails(getDoc(doc(as('zed'), 'players', 'oa')));
    await assertFails(getDoc(doc(anon(), 'players', 'oa')));
  });
  it('refuse une heure de présence fixée par le client et les champs inconnus', async () => {
    await assertFails(setDoc(doc(as('oa'), 'players', 'oa'), { ...profile, lastSeen: Timestamp.now() }));
    await assertFails(setDoc(doc(as('oa'), 'players', 'oa'), { ...profile, admin: true }));
  });
  it('la progression personnelle n’est visible que par son titulaire', async () => {
    const ref = (db: Firestore) => doc(db, 'players', 'oa', 'private', 'progress');
    await assertSucceeds(setDoc(ref(as('oa')), { v: 1, data: '{}', updated: serverTimestamp() }));
    await assertSucceeds(getDoc(ref(as('oa'))));
    await assertFails(getDoc(ref(as('jsk'))));
    await assertFails(setDoc(ref(as('jsk')), { v: 1, data: '{}', updated: serverTimestamp() }));
  });
});

describe('Invitations et sessions', () => {
  it('OA invite JSK ; JSK lit l’invitation ; un tiers ne la voit pas', async () => {
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's1'), session()));
    await assertSucceeds(getDoc(doc(as('jsk'), 'sessions', 's1')));
    await assertSucceeds(getDocs(query(collection(as('jsk'), 'sessions'), where('players', 'array-contains', 'jsk'))));
    await assertFails(getDoc(doc(as('zed'), 'sessions', 's1')));
  });
  it('refuse une session créée au nom de l’autre, avec un inconnu ou déjà démarrée', async () => {
    await assertFails(setDoc(doc(as('oa'), 'sessions', 's1'), session({ host: 'jsk' })));
    await assertFails(setDoc(doc(as('oa'), 'sessions', 's2'), session({ players: ['oa', 'zed'] })));
    await assertFails(setDoc(doc(as('oa'), 'sessions', 's3'), session({ status: 'finished' })));
    await assertFails(setDoc(doc(as('oa'), 'sessions', 's4'), session({ createdAt: Timestamp.now() })));
  });
  it('seul l’invité accepte ou refuse ; l’hôte peut annuler', async () => {
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's1'), session()));
    await assertFails(updateDoc(doc(as('oa'), 'sessions', 's1'), { status: 'lobby' }));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', 's1'), { status: 'lobby' }));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's2'), session()));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', 's2'), { status: 'declined', endedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's3'), session()));
    await assertSucceeds(updateDoc(doc(as('oa'), 'sessions', 's3'), { status: 'cancelled', endedAt: serverTimestamp() }));
  });
  it('le départ exige que les deux joueurs soient prêts', async () => {
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's1'), session()));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', 's1'), { status: 'lobby' }));
    await assertFails(updateDoc(doc(as('oa'), 'sessions', 's1'), { status: 'running', ready: { oa: true }, qStart: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(as('oa'), 'sessions', 's1'), { status: 'running', ready: { oa: true, jsk: true }, qStart: serverTimestamp(), startedAt: serverTimestamp() }));
  });
  it('on ne peut pas changer les joueurs ni l’hôte d’une session', async () => {
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's1'), session()));
    await assertFails(updateDoc(doc(as('jsk'), 'sessions', 's1'), { status: 'lobby', host: 'jsk' }));
  });
});

describe('Réponses et avancement (Quiz Battle, question par question)', () => {
  it('la correction est vérifiée par le serveur et une réponse ne se modifie pas', async () => {
    await seedRunning();
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 2, true)));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 0, true)));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 1, false)));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'jsk_0'), answer('jsk', 0, 1, false, 'oa')));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_1'), answer('oa', 1, 0, true)));
    await assertFails(setDoc(doc(as('zed'), 'sessions/s1/answers', 'zed_0'), answer('zed', 0, 0, true)));
  });
  it('question suivante seulement quand les deux ont répondu, puis fin de partie', async () => {
    await seedRunning();
    const ref = (db: Firestore) => doc(db, 'sessions', 's1');
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 0, true)));
    await assertFails(updateDoc(ref(as('oa')), { current: 1, qStart: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(as('jsk'), 'sessions/s1/answers', 'jsk_0'), answer('jsk', 0, 3, false)));
    await assertFails(updateDoc(ref(as('oa')), { current: 2, qStart: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref(as('jsk')), { current: 1, qStart: serverTimestamp() }));
    await assertFails(updateDoc(ref(as('oa')), { status: 'finished', endedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_1'), answer('oa', 1, 0, true)));
    await assertSucceeds(setDoc(doc(as('jsk'), 'sessions/s1/answers', 'jsk_1'), answer('jsk', 1, 0, true)));
    await assertSucceeds(updateDoc(ref(as('oa')), { status: 'finished', endedAt: serverTimestamp() }));
    const snap = await getDoc(ref(as('jsk')));
    expect(snap.data()?.status).toBe('finished');
  });
  it('le temps écoulé permet d’avancer ; une réponse trop tardive est refusée', async () => {
    await seedRunning({ config: { sec: 1, total: 0, answerMode: 'solo' } });
    await sleep(2300);
    await assertSucceeds(updateDoc(doc(as('oa'), 'sessions', 's1'), { current: 1, qStart: serverTimestamp() }));
    await sleep(6300);
    await assertFails(setDoc(doc(as('jsk'), 'sessions/s1/answers', 'jsk_1'), answer('jsk', 1, 0, true)));
  }, 20000);
});

describe('Challenge simultané (race) et différé (async)', () => {
  it('race : chacun répond à son rythme ; la fin exige les deux parties terminées', async () => {
    await seedRunning({ kind: 'challenge', mode: 'race', config: { sec: 0, total: 300, answerMode: 'solo' } });
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_1'), answer('oa', 1, 0, true)));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/runs', 'oa'), { startedAt: serverTimestamp(), finishedAt: null }));
    await assertSucceeds(updateDoc(doc(as('oa'), 'sessions/s1/runs', 'oa'), { finishedAt: serverTimestamp() }));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 0, true)));
    await assertFails(updateDoc(doc(as('oa'), 'sessions', 's1'), { status: 'finished', endedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(as('jsk'), 'sessions/s1/runs', 'jsk'), { startedAt: serverTimestamp(), finishedAt: null }));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions/s1/runs', 'jsk'), { finishedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', 's1'), { status: 'finished', endedAt: serverTimestamp() }));
  });
  it('async : il faut commencer sa partie avant de répondre ; l’hôte peut jouer avant l’acceptation', async () => {
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions', 's1'), session({ kind: 'challenge', mode: 'async', config: { sec: 0, total: 300, answerMode: 'solo' } })));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 0, true)));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/runs', 'oa'), { startedAt: serverTimestamp(), finishedAt: null }));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 0, true)));
    await assertFails(updateDoc(doc(as('oa'), 'sessions/s1/runs', 'oa'), { startedAt: Timestamp.now(), finishedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(as('jsk'), 'sessions', 's1'), { status: 'running' }));
  });
  it('défi du jour : identifiant déterministe, créé directement « en cours »', async () => {
    const sid = '8233465600000-daily-2026-12-17-jsk-oa';
    await assertSucceeds(getDoc(doc(as('jsk'), 'sessions', sid)));
    await assertSucceeds(setDoc(doc(as('jsk'), 'sessions', sid), session({ kind: 'daily', mode: 'async', host: 'jsk', players: ['jsk', 'oa'], status: 'running', config: { sec: 0, total: 0, answerMode: 'solo' } })));
    await assertFails(setDoc(doc(as('oa'), 'sessions', 'x1'), session({ kind: 'daily', mode: 'async', status: 'running' })));
  });
});

describe('Préparation collective', () => {
  it('réponse commune, proposition, discussion et fin de séance', async () => {
    await seedRunning({ kind: 'collective', config: { sec: 0, total: 0, answerMode: 'together' } });
    const ref = (db: Firestore) => doc(db, 'sessions', 's1');
    await assertSucceeds(updateDoc(ref(as('jsk')), { proposal: { i: 0, choice: 2, by: 'jsk' } }));
    await assertFails(updateDoc(ref(as('jsk')), { proposal: { i: 0, choice: 2, by: 'oa' } }));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'team_0'), answer('team', 0, 0, true, 'oa')));
    await assertSucceeds(updateDoc(ref(as('jsk')), { current: 1, qStart: serverTimestamp(), proposal: null }));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/messages', 'm1'), { p: 'oa', text: 'Je pense que c’est la B', at: serverTimestamp() }));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/messages', 'm2'), { p: 'jsk', text: 'usurpation', at: serverTimestamp() }));
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/messages', 'm3'), { p: 'oa', text: 'x'.repeat(501), at: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref(as('oa')), { status: 'finished', endedAt: serverTimestamp() }));
  });
  it('réponse individuelle refusée au nom de l’équipe en mode « chacun de son côté »', async () => {
    await seedRunning({ kind: 'collective', config: { sec: 0, total: 0, answerMode: 'solo' } });
    await assertFails(setDoc(doc(as('oa'), 'sessions/s1/answers', 'team_0'), answer('team', 0, 0, true, 'oa')));
    await assertSucceeds(setDoc(doc(as('oa'), 'sessions/s1/answers', 'oa_0'), answer('oa', 0, 0, true)));
    await assertSucceeds(updateDoc(doc(as('oa'), 'sessions', 's1'), { current: 1, qStart: serverTimestamp() }));
  });
});
