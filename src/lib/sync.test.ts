import { generateCode, mergeStates, normalizeCode, pickSyncable, stableStringify, type Syncable } from './sync';

const empty = (): Syncable => ({ cards: {}, q: {}, exams: [], days: {}, read: {} });

describe('code de synchronisation', () => {
  it('génère des codes de 12 caractères au format XXXX-XXXX-XXXX', () => {
    const code = generateCode();
    expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
    expect(generateCode()).not.toBe(code);
  });

  it('accepte les saisies approximatives et corrige les confusions O/0, I/L/1', () => {
    expect(normalizeCode(' k7qf m2xp 9tda ')).toBe('K7QF-M2XP-9TDA');
    expect(normalizeCode('K7QF-M2XP-9TDO')).toBe('K7QF-M2XP-9TD0');
    expect(normalizeCode('k7qf-m2xp-9tdl')).toBe('K7QF-M2XP-9TD1');
    expect(normalizeCode('K7QF-M2XP')).toBeNull();
    expect(normalizeCode('K7QF-M2XP-9TDU')).toBeNull();
  });
});

describe('fusion de deux progressions', () => {
  it('garde la révision de flashcard la plus récente', () => {
    const a = { ...empty(), cards: { 'x#1': { g: 1 as const, iv: 1, due: 10, n: 1, last: 100 } } };
    const b = { ...empty(), cards: { 'x#1': { g: 3 as const, iv: 4, due: 20, n: 2, last: 200 }, 'x#2': { g: 2 as const, iv: 2, due: 5, n: 1, last: 50 } } };
    const m = mergeStates(a, b);
    expect(m.cards['x#1'].g).toBe(3);
    expect(Object.keys(m.cards)).toHaveLength(2);
  });

  it('garde la statistique de question la plus récente et réunit examens, journées et fiches lues', () => {
    const exam = (id: string, date: number) => ({ id, examId: 'e', label: 'E', date, score: 30, total: 40, perTheme: {}, duration: 60, order: [], answers: {}, timeUp: false });
    const a: Syncable = {
      cards: {},
      q: { q1: { s: 3, c: 2, w: 1, lw: false, t: 300 } },
      exams: [exam('A', 2)],
      days: { '2026-12-01': { q: 5, f: 2 } },
      read: { ch1: 500 },
    };
    const b: Syncable = {
      cards: {},
      q: { q1: { s: 2, c: 1, w: 1, lw: true, t: 200 }, q2: { s: 1, c: 1, w: 0, lw: false, t: 100 } },
      exams: [exam('B', 1), exam('A', 2)],
      days: { '2026-12-01': { q: 3, f: 6, s: true } },
      read: { ch1: 400, ch2: 450 },
    };
    const m = mergeStates(a, b);
    expect(m.q.q1.t).toBe(300);
    expect(m.q.q2).toBeDefined();
    expect(m.exams.map((e) => e.id)).toEqual(['B', 'A']);
    expect(m.days['2026-12-01']).toEqual({ q: 5, f: 6, s: true });
    expect(m.read).toEqual({ ch1: 400, ch2: 450 });
  });

  it('est symétrique et idempotente', () => {
    const a: Syncable = { ...empty(), q: { q1: { s: 1, c: 1, w: 0, lw: false, t: 5 } }, read: { c: 3 } };
    const b: Syncable = { ...empty(), q: { q2: { s: 1, c: 0, w: 1, lw: true, t: 7 } }, read: { c: 2 } };
    const ab = stableStringify(mergeStates(a, b));
    expect(stableStringify(mergeStates(b, a))).toBe(ab);
    expect(stableStringify(mergeStates(mergeStates(a, b), b))).toBe(ab);
  });

  it('ignore les données reçues mal formées', () => {
    const p = pickSyncable({ cards: 'x', q: null, exams: [{ id: 'ok' }, 3, null], days: [], read: {} } as never);
    expect(p.cards).toEqual({});
    expect(p.q).toEqual({});
    expect(p.exams).toHaveLength(1);
    expect(p.days).toEqual({});
  });
});
