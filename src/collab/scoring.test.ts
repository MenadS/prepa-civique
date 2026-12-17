import { describe, expect, it } from 'vitest';
import type { Item } from './content';
import { KINDS } from './kinds';
import { computeResult, funMessage, standings, type SessionLike } from './scoring';

const qcm = (ref: string): Item => ({ t: 'qcm', ref, o: [0, 1, 2, 3], ans: 0 });
function session(over: Partial<SessionLike> = {}): SessionLike {
  return {
    id: 's1',
    kind: 'battle',
    mode: 'step',
    players: ['oa', 'jsk'],
    config: { ...KINDS.battle.defaults },
    items: [qcm('a'), qcm('b'), qcm('c')],
    qStart: 1000,
    startedAt: 1000,
    createdAt: 0,
    endedAt: 31000,
    status: 'finished',
    ...over,
  };
}
const ans = (p: string, i: number, choice: number | number[], at: number) => ({ p, by: p, i, choice, at });

describe('scores', () => {
  it('Quiz Battle : 100 points par bonne réponse, +50 au plus rapide', () => {
    const r = computeResult(session(), [ans('oa', 0, 0, 2000), ans('jsk', 0, 0, 1500), ans('oa', 1, 0, 9000), ans('jsk', 1, 2, 8000), ans('oa', 2, 1, 15000)]);
    expect(r.players.oa).toMatchObject({ correct: 2, wrong: 1, unanswered: 0, base: 200, bonus: 50, points: 250 });
    expect(r.players.jsk).toMatchObject({ correct: 1, wrong: 1, unanswered: 1, base: 100, bonus: 50, points: 150 });
    expect(r.winner).toBe('oa');
    expect(r.players.oa.pct).toBe(67);
  });
  it('Qui répond le plus vite : +100 au premier qui répond juste', () => {
    const r = computeResult(session({ kind: 'rapide' }), [ans('oa', 0, 0, 2000), ans('jsk', 0, 0, 2500)]);
    expect(r.players.oa.points).toBe(200);
    expect(r.players.jsk.points).toBe(100);
  });
  it('match nul', () => {
    const r = computeResult(session({ config: { ...KINDS.battle.defaults, speed: false } }), [ans('oa', 0, 0, 2000), ans('jsk', 1, 0, 2500)]);
    expect(r.tie).toBe(true);
    expect(r.winner).toBeNull();
  });
  it('challenge simultané : temps utilisé depuis le départ commun, plafonné à la durée', () => {
    const s = session({ kind: 'challenge', mode: 'race', config: { ...KINDS.challenge.defaults, total: 60 }, qStart: 0 });
    const r = computeResult(s, [ans('oa', 0, 0, 20000), ans('oa', 1, 0, 30000), ans('jsk', 0, 0, 90000)], { oa: { startedAt: 0, finishedAt: 30000 } });
    expect(r.players.oa.timeMs).toBe(30000);
    expect(r.players.jsk.timeMs).toBe(60000);
  });
  it('différé : un joueur qui n’a pas joué = pas de vainqueur', () => {
    const s = session({ kind: 'challenge', mode: 'async', config: { ...KINDS.challenge.defaults } });
    const r = computeResult(s, [ans('oa', 0, 0, 2000)], { oa: { startedAt: 1000, finishedAt: 5000 } });
    expect(r.players.jsk.played).toBe(false);
    expect(r.winner).toBeNull();
    expect(r.competitive).toBe(false);
  });
  it('associer : crédit partiel (25 points par paire)', () => {
    const asso: Item = { t: 'asso', set: 'dates', pairs: ['a', 'b', 'c', 'd'], o: [0, 1, 2, 3], ans: [0, 1, 2, 3] };
    const r = computeResult(session({ kind: 'associer', items: [asso], config: { ...KINDS.associer.defaults, speed: false } }), [ans('oa', 0, [0, 1, 3, 2], 2000)]);
    expect(r.players.oa.base).toBe(50);
    expect(r.players.oa.correct).toBe(0);
  });
  it('préparation collective (réponse commune) : comptée pour les deux, pas de vainqueur', () => {
    const s = session({ kind: 'collective', config: { ...KINDS.collective.defaults, answerMode: 'together' } });
    const r = computeResult(s, [{ p: 'team', by: 'oa', i: 0, choice: 0, at: 2000 }]);
    expect(r.players.oa.correct).toBe(1);
    expect(r.players.jsk.correct).toBe(1);
    expect(r.winner).toBeNull();
  });
  it('tableau des scores, séries et messages', () => {
    const win = (id: string, who: string, t: number) =>
      computeResult(session({ id, endedAt: t }), [ans(who, 0, 0, 1), ans(who === 'oa' ? 'jsk' : 'oa', 0, 2, 2)]);
    const r1 = win('a', 'oa', 1), r2 = win('b', 'jsk', 2), r3 = win('c', 'jsk', 3);
    const st = standings([r1, r2, r3], ['oa', 'jsk']);
    expect(st.players.oa.wins).toBe(1);
    expect(st.players.jsk.wins).toBe(2);
    expect(st.players.jsk.streak).toBe(2);
    expect(st.leader).toBe('jsk');
    const before = standings([r1], ['oa', 'jsk']);
    const mid = standings([r1, r2], ['oa', 'jsk']);
    expect(funMessage(r2, before, mid, (x) => x.toUpperCase())).toBe('JSK revient dans le match ! Égalité au classement.');
    expect(funMessage(r3, mid, st, (x) => x.toUpperCase())).toBe('JSK prend l’avantage !');
    expect(funMessage(r1, standings([], ['oa', 'jsk']), before, (x) => x.toUpperCase())).toBe('OA prend l’avantage !');
  });
});
