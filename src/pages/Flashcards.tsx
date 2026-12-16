import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SegBar } from '../components/charts';
import { FlashcardDeck } from '../components/FlashcardDeck';
import { PageHead } from '../components/ui';
import { CHAPTERS, CHAPTER_BY_ID, FLASHCARDS } from '../data/chapters';
import { THEMES, THEME_BY_ID } from '../data/themes';
import type { ThemeId } from '../data/types';
import { hash, rng, shuffle } from '../lib/random';
import { GRADES } from '../lib/srs';
import { cardSplit } from '../lib/stats';
import { getState, useStore } from '../lib/store';

const SIZES = [10, 20, 40];

/** Segments de maîtrise : rampe ordinale validée (du plus clair au plus foncé) + gris pour les cartes jamais vues. */
export function masterySegments(split: number[]) {
  return [
    { label: 'Jamais vues', value: split[0], color: 'var(--line-strong)' },
    ...GRADES.map((g, i) => ({ label: g.label, value: split[i + 1], color: `var(--seq-${i + 1})`, ink: `var(--seq-ink-${i + 1})` })),
  ];
}

function selection(mode: string, theme: ThemeId | null, chapter: string | null, now: number): string[] {
  const s = getState();
  let pool = FLASHCARDS.filter((f) => (!theme || CHAPTER_BY_ID[f.chapter].theme === theme) && (!chapter || f.chapter === chapter));
  if (mode === 'a-revoir') pool = pool.filter((f) => s.cards[f.id] && s.cards[f.id].due <= now).sort((a, b) => s.cards[a.id].due - s.cards[b.id].due);
  else if (mode === 'nouvelles') pool = pool.filter((f) => !s.cards[f.id]);
  else if (mode === 'difficiles') pool = pool.filter((f) => s.cards[f.id] && s.cards[f.id].g <= 1);
  else pool = shuffle(pool, rng(hash(String(now))));
  return pool.map((f) => f.id);
}

export function FlashcardsPage() {
  const [params, setParams] = useSearchParams();
  const theme = (params.get('theme') as ThemeId | null) ?? null;
  const chapter = params.get('chapitre');
  const mode = params.get('mode') ?? (chapter ? 'tout' : '');
  const [size, setSize] = useState(20);
  const [run, setRun] = useState(0);
  const state = useStore((s) => s);
  const now = useMemo(() => Date.now(), [run, mode, theme, chapter]); // eslint-disable-line react-hooks/exhaustive-deps

  const scopeIds = FLASHCARDS.filter((f) => (!theme || CHAPTER_BY_ID[f.chapter].theme === theme) && (!chapter || f.chapter === chapter)).map((f) => f.id);
  const split = cardSplit(state, scopeIds);
  const due = scopeIds.filter((id) => state.cards[id] && state.cards[id].due <= now).length;
  const hard = scopeIds.filter((id) => state.cards[id] && state.cards[id].g <= 1).length;

  const ids = useMemo(() => (mode ? selection(mode, theme, chapter, now) : []), [mode, theme, chapter, now]);
  const deck = chapter ? ids : ids.slice(0, size);

  function set(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
    setRun((r) => r + 1);
  }

  const scopeLabel = chapter ? CHAPTER_BY_ID[chapter]?.title : theme ? THEME_BY_ID[theme].label : 'Tous les thèmes';

  return (
    <div className="stack">
      <PageHead eyebrow="Réviser" title="Flashcards">
        <p>
          Retournez la carte, puis indiquez votre niveau : <em>Je ne connais pas</em>, <em>J’ai des difficultés</em>, <em>Je connais partiellement</em> ou <em>Je maîtrise</em>. Les
          cartes reviennent d’autant plus souvent que vous les maîtrisez mal (dans quelques minutes, demain, dans quelques jours ou quelques semaines).
        </p>
      </PageHead>

      {!mode ? (
        <>
          <section className="card stack" style={{ gap: '0.8rem' }}>
            <div className="row between">
              <h2 style={{ margin: 0 }}>Choisir un paquet</h2>
              <span className="small muted">{scopeLabel}</span>
            </div>
            <div className="pill-list" role="group" aria-label="Thème">
              <button className="chip" aria-pressed={!theme && !chapter} onClick={() => set({ theme: null, chapitre: null })}>
                Tous les thèmes
              </button>
              {THEMES.map((t) => (
                <button key={t.id} className={`chip t-${t.id}`} aria-pressed={theme === t.id} onClick={() => set({ theme: t.id, chapitre: null })}>
                  <span className="theme-dot" aria-hidden /> {t.short}
                </button>
              ))}
            </div>
            <label className="small row">
              Chapitre :
              <select className="input" value={chapter ?? ''} onChange={(e) => set({ chapitre: e.target.value || null })}>
                <option value="">Tous</option>
                {CHAPTERS.filter((c) => !theme || c.theme === theme).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="row small">
              Taille de la série :
              <div className="segmented" role="group" aria-label="Nombre de cartes">
                {SIZES.map((n) => (
                  <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid cols-2">
              <button className="btn primary" disabled={!due} onClick={() => set({ mode: 'a-revoir' })}>
                🔁 Cartes à revoir ({due})
              </button>
              <button className="btn" disabled={!split[0]} onClick={() => set({ mode: 'nouvelles' })}>
                ✨ Nouvelles cartes ({split[0]})
              </button>
              <button className="btn" disabled={!hard} onClick={() => set({ mode: 'difficiles' })}>
                💪 Cartes difficiles ({hard})
              </button>
              <button className="btn" onClick={() => set({ mode: 'tout' })}>
                🔀 Toutes, mélangées ({scopeIds.length})
              </button>
            </div>
          </section>
          <section className="card">
            <h2>Niveau de maîtrise — {scopeLabel}</h2>
            <SegBar caption={`Répartition des ${scopeIds.length} flashcards par niveau de maîtrise`} segments={masterySegments(split)} unit=" carte(s)" />
          </section>
        </>
      ) : (
        <section className="card">
          <div className="row between" style={{ marginBottom: '0.6rem' }}>
            <span className="small muted">{scopeLabel}</span>
            <button className="btn small ghost" onClick={() => set({ mode: null })}>
              ← Changer de paquet
            </button>
          </div>
          <FlashcardDeck ids={deck} onDone={() => set({ mode: null })} doneLabel="Choisir un autre paquet" />
        </section>
      )}
      <p className="tiny muted">
        Astuce : au clavier, <span className="kbd">Espace</span> retourne la carte et les touches <span className="kbd">1</span> à <span className="kbd">4</span> donnent votre
        niveau. Toutes les notions viennent des rubriques <Link to="/retenir">À retenir</Link> des fiches.
      </p>
    </div>
  );
}
