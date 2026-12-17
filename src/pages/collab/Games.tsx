import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { itemsFor, partCorrect, viewOf, type Choice, type Kind } from '../../collab/content';
import { KINDS } from '../../collab/kinds';
import { useActivity } from '../../collab/presence';
import { useMe } from '../../collab/auth';
import { Countdown, Explanation, ItemPlayer } from '../../collab/ui';
import { actions } from '../../lib/store';

const SOLO: { kind: Kind; count: number; sec: number; text: string }[] = [
  { kind: 'vf', count: 12, sec: 0, text: '12 affirmations à juger' },
  { kind: 'devine', count: 8, sec: 0, text: '8 définitions du Livret' },
  { kind: 'associer', count: 3, sec: 0, text: '3 manches de 4 paires' },
  { kind: 'rapide', count: 10, sec: 10, text: '10 questions, 10 secondes chacune' },
];
const BEST_KEY = 'prepa-civique-v2:solo-best';

function readBest(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function Games() {
  const best = readBest();
  const me = useMe();
  useActivity(me ? 'Joue en solo' : null);
  return (
    <div className="stack">
      <header className="page-head">
        <div className="eyebrow">Version 2 – jeux</div>
        <h1>Jeux en solo</h1>
        <p>Des jeux courts pour apprendre autrement, à partir des contenus du Livret. Pour jouer à deux, passez par le mode collaboratif.</p>
      </header>
      <div className="tiles">
        {SOLO.map((g) => (
          <Link key={g.kind} className={`tile k-${g.kind}`} to={`/jeux/${g.kind}`}>
            <span className="tile-icon" aria-hidden>
              {KINDS[g.kind].icon}
            </span>
            <strong>{g.kind === 'rapide' ? 'Chrono' : KINDS[g.kind].label}</strong>
            <span className="small muted">{g.text}</span>
            {best[g.kind] !== undefined && <span className="chip good">Record : {best[g.kind]} pts</span>}
          </Link>
        ))}
        <Link className="tile k-battle" to="/ensemble">
          <span className="tile-icon" aria-hidden>
            🤝
          </span>
          <strong>À deux</strong>
          <span className="small muted">Challenges, Quiz Battle, préparation collective, défi du jour</span>
        </Link>
      </div>
    </div>
  );
}

export function SoloGame() {
  const { kind } = useParams();
  const game = SOLO.find((g) => g.kind === kind);
  const [seed, setSeed] = useState(() => String(Date.now()));
  if (!game) return <Navigate to="/jeux" replace />;
  return <SoloRun key={seed} game={game} seed={seed} again={() => setSeed(String(Date.now()))} />;
}

function SoloRun({ game, seed, again }: { game: (typeof SOLO)[number]; seed: string; again: () => void }) {
  const items = useMemo(() => itemsFor(game.kind, { themes: [], count: game.count, difficulty: game.kind === 'rapide' ? 'moyen' : 'mixte' }, seed), [game, seed]);
  const [i, setI] = useState(0);
  const [choices, setChoices] = useState<(Choice | null)[]>([]);
  const [qStart, setQStart] = useState(Date.now());
  const [points, setPoints] = useState(0);
  const item = items[i];
  const view = useMemo(() => (item ? viewOf(item) : null), [item]);
  const chosen = choices[i];
  const answered = chosen !== undefined;
  const deadline = game.sec ? qStart + game.sec * 1000 : null;
  useActivity(`Joue en solo : ${KINDS[game.kind].label}`);

  useEffect(() => {
    if (!deadline || answered) return;
    const t = setTimeout(() => record(null), deadline - Date.now());
    return () => clearTimeout(t);
  });

  function record(c: Choice | null) {
    if (answered) return;
    const next = [...choices];
    next[i] = c;
    setChoices(next);
    const part = c === null ? 0 : partCorrect(item, c);
    const speed = deadline ? Math.round(50 * Math.max(0, (deadline - Date.now()) / (game.sec * 1000))) : 0;
    setPoints((p) => p + Math.round(100 * part) + (part === 1 ? speed : 0));
    if (item.t === 'qcm') actions.answer(item.ref, part === 1);
  }

  const title = game.kind === 'rapide' ? 'Chrono' : KINDS[game.kind].label;
  if (i >= items.length) {
    const good = items.filter((it, k) => choices[k] !== null && choices[k] !== undefined && partCorrect(it, choices[k]!) === 1).length;
    return <SoloResult kind={game.kind} title={title} points={points} good={good} total={items.length} again={again} />;
  }

  return (
    <div className="stack narrow">
      <div className="breadcrumb">
        <Link to="/jeux">Jeux</Link> › {title}
      </div>
      <div className="row between">
        <h1 className="game-title">{title}</h1>
        <span className="small muted">
          {i + 1} / {items.length} · <strong>{points} pts</strong>
        </span>
      </div>
      {deadline && !answered && <Countdown deadline={deadline} totalMs={game.sec * 1000} />}
      <section className="card">
        <ItemPlayer item={item} view={view!} chosen={chosen ?? null} reveal={answered} onChoose={record} />
      </section>
      {answered && (
        <>
          {item.t !== 'asso' && <Explanation view={view!} correct={chosen === null ? false : partCorrect(item, chosen) === 1} />}
          <button
            className="btn primary big"
            onClick={() => {
              setI(i + 1);
              setQStart(Date.now());
            }}
          >
            {i + 1 < items.length ? 'Suivant →' : 'Voir mon score'}
          </button>
        </>
      )}
    </div>
  );
}

/** Écran de fin d'une partie solo : le record est calculé une seule fois, puis enregistré. */
function SoloResult({ kind, title, points, good, total, again }: { kind: string; title: string; points: number; good: number; total: number; again: () => void }) {
  const [record] = useState(() => points > (readBest()[kind] ?? -1));
  useEffect(() => {
    const best = readBest();
    if (points > (best[kind] ?? -1)) localStorage.setItem(BEST_KEY, JSON.stringify({ ...best, [kind]: points }));
  }, [kind, points]);
  return (
    <div className="stack narrow">
      <div className="breadcrumb">
        <Link to="/jeux">Jeux</Link> › {title}
      </div>
      <section className="card result-banner fade-in">
        <h1 className="game-title">{title} : partie terminée</h1>
        <div className="hero-figure">{points} pts</div>
        <h2 style={{ margin: 0 }}>
          {good}/{total} bonnes réponses
        </h2>
        {record && <p className="result-message">🏅 Nouveau record personnel !</p>}
      </section>
      <div className="row">
        <button className="btn primary big" onClick={again}>
          🔁 Rejouer
        </button>
        <Link className="btn" to="/jeux">
          Autres jeux
        </Link>
      </div>
    </div>
  );
}
