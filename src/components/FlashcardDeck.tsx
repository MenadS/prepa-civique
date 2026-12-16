import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CHAPTER_BY_ID, FLASHCARD_BY_ID } from '../data/chapters';
import { GRADES, type Grade } from '../lib/srs';
import { actions, useStore } from '../lib/store';
import { Illustration } from './Illustration';
import { Kind, PageRef, ProgressLine } from './ui';

const ICONS = ['✗', '~', '≈', '✓'];

/** Paquet de flashcards : recto, verso, puis auto-évaluation sur 4 niveaux (répétition espacée). */
export function FlashcardDeck({ ids, onDone, doneLabel = 'Terminer' }: { ids: string[]; onDone?: () => void; doneLabel?: string }) {
  const [queue, setQueue] = useState<string[]>(ids);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tally, setTally] = useState<number[]>([0, 0, 0, 0]);
  const cards = useStore((s) => s.cards);

  useEffect(() => {
    setQueue(ids);
    setPos(0);
    setFlipped(false);
    setTally([0, 0, 0, 0]);
  }, [ids.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const id = queue[pos];
  const card = id ? FLASHCARD_BY_ID[id] : undefined;

  function grade(g: Grade) {
    if (!card) return;
    actions.grade(card.id, g);
    setTally((t) => t.map((v, i) => (i === g ? v + 1 : v)));
    // « Je ne connais pas » : la carte revient en fin de séance.
    if (g === 0 && queue.filter((q) => q === card.id).length < 3) setQueue((q) => [...q, card.id]);
    setFlipped(false);
    setPos((p) => p + 1);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!card) return;
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        grade((Number(e.key) - 1) as Grade);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!queue.length) return <p className="muted">Aucune carte à réviser pour cette sélection.</p>;

  if (!card) {
    const total = tally.reduce((a, b) => a + b, 0);
    return (
      <div className="card pop stack" role="status">
        <h3>Séance terminée</h3>
        <p className="muted">{total} évaluation(s). Les cartes reviendront automatiquement selon votre niveau de maîtrise.</p>
        <div className="grid cols-4">
          {GRADES.map((g) => (
            <div key={g.grade} className="stat">
              <span className="label">{g.label}</span>
              <span className="value">{tally[g.grade]}</span>
            </div>
          ))}
        </div>
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              setQueue(ids);
              setPos(0);
              setTally([0, 0, 0, 0]);
            }}
          >
            Revoir ce paquet
          </button>
          {onDone && (
            <button className="btn primary" onClick={onDone}>
              {doneLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  const chapter = CHAPTER_BY_ID[card.chapter];
  const state = cards[card.id];
  return (
    <div className="stack">
      <div className="row between small muted">
        <span>
          Carte {Math.min(pos + 1, queue.length)} / {queue.length}
        </span>
        <span>{state ? `Dernier niveau : ${GRADES[state.g].label}` : 'Nouvelle carte'}</span>
      </div>
      <ProgressLine value={pos / queue.length} label="Avancement du paquet" />
      <div className="flash-wrap">
        <div
          className={`flash ${flipped ? 'flipped' : ''}`}
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          aria-label={flipped ? 'Verso de la carte, cliquer pour revoir le recto' : 'Recto de la carte, cliquer pour retourner'}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setFlipped((f) => !f);
          }}
        >
          <div className="flash-face front" aria-hidden={flipped}>
            <div className="row between">
              <Kind kind={card.kind} />
              <span className="tiny muted">{chapter?.title}</span>
            </div>
            <div className="big">{card.front}</div>
            <div className="hint">Touchez la carte (ou Espace) pour voir la réponse</div>
          </div>
          <div className="flash-face back" aria-hidden={!flipped}>
            <div className="row between">
              <Kind kind={card.kind} />
              <PageRef pages={card.p} />
            </div>
            <div className="small muted">{card.front}</div>
            <div className="big" style={{ margin: '0.3rem 0' }}>
              {card.back}
            </div>
            {card.more && (
              <p className="small" style={{ textAlign: 'center' }}>
                {card.more}
              </p>
            )}
            {card.img && (
              <div className="flash-illus">
                <Illustration name={card.img} caption={false} />
              </div>
            )}
          </div>
        </div>
      </div>
      {flipped ? (
        <div className="grades fade-in" role="group" aria-label="Votre niveau de maîtrise">
          {GRADES.map((g) => (
            <button key={g.grade} className="grade-btn" style={{ ['--gc' as string]: g.color }} onClick={() => grade(g.grade)}>
              <span className="icon" aria-hidden>
                {ICONS[g.grade]}
              </span>
              {g.label}
              <span className="tiny muted">touche {g.grade + 1}</span>
            </button>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center' }}>
          <button className="btn primary" onClick={() => setFlipped(true)}>
            Voir la réponse
          </button>
        </div>
      )}
      {chapter && (
        <div className="row small" style={{ justifyContent: 'center' }}>
          <Link to={`/fiche/${chapter.id}`}>Ouvrir la fiche</Link>·<Link to={`/entrainement?chapitre=${chapter.id}`}>S’entraîner sur ce chapitre</Link>
        </div>
      )}
    </div>
  );
}
