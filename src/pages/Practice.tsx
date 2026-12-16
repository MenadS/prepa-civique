import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QuizRunner } from '../components/Quiz';
import { HorsLivret, PageHead, PageRef, ThemeChip } from '../components/ui';
import { CHAPTERS, CHAPTER_BY_ID } from '../data/chapters';
import { QUESTIONS, QUESTION_BY_ID } from '../data/questions';
import { THEMES, THEME_BY_ID } from '../data/themes';
import type { Question, ThemeId } from '../data/types';
import { hash, rng, shuffle } from '../lib/random';
import { getState, useStore } from '../lib/store';

const SIZES: [number, string][] = [
  [10, '10'],
  [20, '20'],
  [0, 'Toutes'],
];

function pool(mode: string | null, theme: ThemeId | null, chapter: string | null): Question[] {
  const s = getState();
  let qs = QUESTIONS;
  if (chapter) qs = qs.filter((q) => q.chapter === chapter);
  if (theme) qs = qs.filter((q) => q.theme === theme);
  if (mode === 'officielle') qs = qs.filter((q) => q.source === 'officielle');
  if (mode === 'situations') qs = qs.filter((q) => q.type === 'situation');
  if (mode === 'erreurs') qs = qs.filter((q) => s.q[q.id]?.lw);
  if (mode === 'nouvelles') qs = qs.filter((q) => !s.q[q.id]);
  return qs;
}

function OfficialList() {
  const [theme, setTheme] = useState<ThemeId | null>(null);
  const [query, setQuery] = useState('');
  const [show, setShow] = useState(false);
  const q = query.trim().toLowerCase();
  const list = QUESTIONS.filter((x) => x.source === 'officielle' && (!theme || x.theme === theme) && (!q || x.question.toLowerCase().includes(q))).sort(
    (a, b) => (a.officialNo ?? 0) - (b.officialNo ?? 0),
  );
  return (
    <section className="card stack" style={{ gap: '0.7rem' }}>
      <h2 style={{ margin: 0 }}>Consulter la liste officielle des questions de connaissance</h2>
      <p className="small muted" style={{ margin: 0 }}>
        Les 258 intitulés de la liste publiée par le ministère de l’Intérieur. Les réponses et explications ont été rédigées à partir du Livret du citoyen (page indiquée) ; lorsque
        le Livret ne traite pas le point, une précision issue d’un texte officiel est signalée.
      </p>
      <div className="pill-list">
        <button className="chip" aria-pressed={!theme} onClick={() => setTheme(null)}>
          Tous
        </button>
        {THEMES.map((t) => (
          <button key={t.id} className={`chip t-${t.id}`} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
            <span className="theme-dot" aria-hidden /> {t.short}
          </button>
        ))}
      </div>
      <div className="row">
        <input
          className="input"
          type="search"
          placeholder="Rechercher une question…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Rechercher une question"
        />
        <button className="chip" aria-pressed={show} onClick={() => setShow((v) => !v)}>
          {show ? 'Masquer les réponses' : 'Afficher les réponses'}
        </button>
      </div>
      <div className="small muted">{list.length} question(s)</div>
      <ol className="list">
        {list.map((x) => (
          <li key={x.id} style={{ padding: '0.6rem 0' }}>
            <div className="row" style={{ alignItems: 'baseline' }}>
              <span className="chip off">n° {x.officialNo}</span>
              <strong style={{ flex: 1 }}>{x.question}</strong>
            </div>
            {show ? (
              <div className="small" style={{ marginTop: 4 }}>
                <span style={{ color: 'var(--good)', fontWeight: 700 }}>→ {x.choices[0]}</span>
                <div className="muted">{x.explanation}</div>
                <div className="row" style={{ marginTop: 4 }}>
                  <PageRef pages={x.pages} />
                  <Link className="chip" to={`/fiche/${x.chapter}`}>
                    Fiche
                  </Link>
                  <Link className="chip" to={`/entrainement?question=${x.id}`}>
                    S’entraîner
                  </Link>
                </div>
                {x.horsLivret && <HorsLivret text={x.horsLivret} />}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PracticePage() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode');
  const theme = (params.get('theme') as ThemeId | null) ?? null;
  const chapter = params.get('chapitre');
  const single = params.get('question');
  const [size, setSize] = useState(10);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(!!(chapter || single || mode || theme));
  const errors = useStore((s) => Object.values(s.q).filter((q) => q.lw).length);
  const seen = useStore((s) => Object.keys(s.q).length);

  const ids = useMemo(() => {
    if (single) return QUESTION_BY_ID[single] ? [single] : [];
    const qs = pool(mode, theme, chapter);
    const ordered = shuffle(qs, rng(hash(`${mode}|${theme}|${chapter}|${run}|${Date.now()}`))).map((q) => q.id);
    return size ? ordered.slice(0, size) : ordered;
  }, [mode, theme, chapter, single, size, run]);

  function go(patch: Record<string, string | null>, start = true) {
    const next = new URLSearchParams(params);
    next.delete('question');
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
    setRun((r) => r + 1);
    setStarted(start);
  }

  const scope = single
    ? 'Question choisie'
    : [
        chapter ? CHAPTER_BY_ID[chapter]?.title : null,
        theme ? THEME_BY_ID[theme].label : null,
        mode === 'officielle'
          ? 'Liste officielle'
          : mode === 'situations'
            ? 'Mises en situation'
            : mode === 'erreurs'
              ? 'Mes erreurs'
              : mode === 'nouvelles'
                ? 'Questions jamais vues'
                : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Toutes les questions';

  if (started) {
    return (
      <div className="stack">
        <PageHead eyebrow="QCM d’entraînement" title={scope} crumbs={[{ to: '/entrainement', label: 'Entraînement' }]} />
        <section className="card">
          <div className="row between" style={{ marginBottom: '0.6rem' }}>
            <span className="small muted">{ids.length} question(s) · correction immédiate</span>
            <button className="btn small ghost" onClick={() => go({ mode: null, theme: null, chapitre: null }, false)}>
              ← Changer de série
            </button>
          </div>
          <QuizRunner key={run + ids.join()} ids={ids} finishLabel="Nouvelle série" onFinish={() => setRun((r) => r + 1)} />
        </section>
      </div>
    );
  }

  const count = (m: string | null, t: ThemeId | null = theme) => pool(m, t, null).length;

  return (
    <div className="stack">
      <PageHead eyebrow="Réviser" title="QCM d’entraînement">
        <p>
          {QUESTIONS.length} questions à 4 propositions et une seule bonne réponse : les 258 questions de la liste officielle, des questions tirées du Livret et des mises en
          situation. Chaque réponse est corrigée et renvoie à la page du Livret.
        </p>
      </PageHead>

      <section className="card stack" style={{ gap: '0.8rem' }}>
        <div className="row between">
          <h2 style={{ margin: 0 }}>Composer une série</h2>
          <div className="row small">
            Nombre de questions :
            <div className="segmented" role="group" aria-label="Nombre de questions">
              {SIZES.map(([n, l]) => (
                <button key={l} aria-pressed={size === n} onClick={() => setSize(n)}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="pill-list" role="group" aria-label="Thème">
          <button className="chip" aria-pressed={!theme} onClick={() => go({ theme: null }, false)}>
            Tous les thèmes
          </button>
          {THEMES.map((t) => (
            <button key={t.id} className={`chip t-${t.id}`} aria-pressed={theme === t.id} onClick={() => go({ theme: t.id }, false)}>
              <span className="theme-dot" aria-hidden /> {t.short}
            </button>
          ))}
        </div>
        <div className="grid cols-3">
          <button className="btn primary" onClick={() => go({ mode: null })}>
            🔀 Questions au hasard ({count(null)})
          </button>
          <button className="btn" onClick={() => go({ mode: 'officielle' })}>
            📋 Liste officielle ({count('officielle')})
          </button>
          <button className="btn" disabled={!count('situations')} onClick={() => go({ mode: 'situations' })}>
            🧭 Mises en situation ({count('situations')})
          </button>
          <button className="btn" disabled={!count('erreurs')} onClick={() => go({ mode: 'erreurs' })}>
            🔁 Mes erreurs ({count('erreurs')})
          </button>
          <button className="btn" disabled={!count('nouvelles')} onClick={() => go({ mode: 'nouvelles' })}>
            ✨ Jamais vues ({count('nouvelles')})
          </button>
        </div>
        <div className="small muted">
          {seen} question(s) déjà vue(s) · {errors} à retravailler. Les mises en situation existent pour deux thèmes : principes et valeurs, droits et devoirs (comme à l’examen).
        </div>
      </section>

      <section className="card">
        <h2>Par chapitre</h2>
        <ul className="list">
          {CHAPTERS.filter((c) => !theme || c.theme === theme).map((c) => {
            const n = QUESTIONS.filter((q) => q.chapter === c.id).length;
            return (
              <li key={c.id}>
                <button
                  className="list-link"
                  style={{ width: '100%', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => go({ chapitre: c.id, mode: null, theme: null })}
                >
                  <ThemeChip theme={c.theme} />
                  <span className="grow">{c.title}</span>
                  <span className="small muted">{n} q.</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <OfficialList />
    </div>
  );
}
