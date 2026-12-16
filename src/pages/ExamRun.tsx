import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { PageHead } from '../components/ui';
import { QUESTION_BY_ID } from '../data/questions';
import { EXAM_RULES } from '../data/themes';
import type { ThemeId } from '../data/types';
import { examById, randomExam } from '../lib/exam';
import { choiceOrder } from '../lib/random';
import { actions, getState, useStore, type ExamAttempt, type ExamResult } from '../lib/store';

const LETTERS = ['A', 'B', 'C', 'D'];
const LIMIT = EXAM_RULES.minutes * 60 * 1000;

function fmt(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function buildResult(attempt: ExamAttempt, timeUp: boolean): ExamResult {
  const now = Date.now();
  const perTheme: Partial<Record<ThemeId, [number, number]>> = {};
  let score = 0;
  for (const id of attempt.order) {
    const q = QUESTION_BY_ID[id];
    const ok = attempt.answers[id] === 0;
    if (ok) score++;
    const cur = perTheme[q.theme] ?? [0, 0];
    perTheme[q.theme] = [cur[0] + (ok ? 1 : 0), cur[1] + 1];
  }
  return {
    id: `r${now.toString(36)}`,
    examId: attempt.examId,
    label: attempt.label,
    date: now,
    score,
    total: attempt.order.length,
    perTheme,
    duration: Math.round(Math.min(now - attempt.startedAt, LIMIT) / 1000),
    order: attempt.order,
    answers: Object.fromEntries(attempt.order.map((id) => [id, attempt.answers[id] ?? null])),
    timeUp,
  };
}

export function ExamRunPage() {
  const { examId = '' } = useParams();
  const attempt = useStore((s) => s.attempt);
  const navigate = useNavigate();
  const spec = useMemo(() => examById(examId), [examId]);

  if (!spec) return <Navigate to="/examens" replace />;

  if (attempt && attempt.examId !== examId) {
    return (
      <div className="stack">
        <PageHead title="Un autre examen est en cours" crumbs={[{ to: '/examens', label: 'Examens blancs' }]} />
        <div className="card stack">
          <p>Vous avez commencé « {attempt.label} ». Reprenez-le ou abandonnez-le avant d’en commencer un autre.</p>
          <div className="row">
            <Link className="btn primary" to={`/examen/${attempt.examId}`}>
              Reprendre « {attempt.label} »
            </Link>
            <button className="btn" onClick={() => actions.abandonExam()}>
              Abandonner et commencer celui-ci
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!attempt) {
    const start = () => {
      const s = getState();
      // Examen aléatoire : poids plus forts pour les questions jamais vues (3) ou ratées (4).
      const order = spec.kind === 'aleatoire' ? randomExam(Number(examId.slice('aleatoire-'.length)), (id) => (!s.q[id] ? 3 : s.q[id].lw ? 4 : 1)).questionIds : spec.questionIds;
      actions.startExam({ examId, label: spec.label, order, answers: {}, flags: [], startedAt: Date.now(), salt: Math.random().toString(36).slice(2) });
    };
    return (
      <div className="stack">
        <PageHead eyebrow="Examen blanc" title={spec.label} crumbs={[{ to: '/examens', label: 'Examens blancs' }]} />
        <section className="card stack">
          <h2 style={{ margin: 0 }}>Conditions de l’épreuve</h2>
          <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
            <li>
              {EXAM_RULES.questions} questions : {EXAM_RULES.connaissance} questions de connaissances et {EXAM_RULES.situation} mises en situation.
            </li>
            <li>{EXAM_RULES.choices} propositions par question, une seule bonne réponse.</li>
            <li>{EXAM_RULES.minutes} minutes maximum : le chronomètre démarre dès que vous commencez. À la fin du temps, vos réponses sont envoyées automatiquement.</li>
            <li>
              Réussite à partir de {EXAM_RULES.passScore} bonnes réponses sur {EXAM_RULES.questions} ({EXAM_RULES.passPercent} %).
            </li>
            <li>Pas de correction pendant l’épreuve : le bilan détaillé s’affiche à la fin.</li>
          </ul>
          <p className="small muted" style={{ margin: 0 }}>
            Vous pouvez revenir sur une question, la marquer pour la revoir, et quitter la page : l’examen reprendra là où vous l’avez laissé (le temps continue de s’écouler).
          </p>
          <div>
            <button className="btn primary" onClick={start}>
              ⏱️ Commencer l’examen
            </button>
          </div>
        </section>
      </div>
    );
  }

  return <ExamSession attempt={attempt} onDone={(id) => navigate(`/resultat/${id}`, { replace: true })} />;
}

function ExamSession({ attempt, onDone }: { attempt: ExamAttempt; onDone: (resultId: string) => void }) {
  const [index, setIndex] = useState(() => {
    const first = attempt.order.findIndex((id) => attempt.answers[id] === undefined || attempt.answers[id] === null);
    return first < 0 ? 0 : first;
  });
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(false);
  const finished = useRef(false);
  const remaining = LIMIT - (now - attempt.startedAt);
  const id = attempt.order[index];
  const q = QUESTION_BY_ID[id];
  const order = useMemo(() => choiceOrder(id, attempt.salt), [id, attempt.salt]);
  const answered = attempt.order.filter((x) => attempt.answers[x] !== undefined && attempt.answers[x] !== null).length;

  function finish(timeUp: boolean) {
    if (finished.current) return;
    finished.current = true;
    const current = getState().attempt ?? attempt;
    const result = buildResult(current, timeUp);
    actions.finishExam(result);
    onDone(result.id);
  }

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (remaining <= 0) finish(true);
  });

  function choose(choiceIdx: number) {
    actions.updateAttempt({ answers: { ...attempt.answers, [id]: choiceIdx } });
  }

  function toggleFlag() {
    const flags = attempt.flags.includes(id) ? attempt.flags.filter((f) => f !== id) : [...attempt.flags, id];
    actions.updateAttempt({ flags });
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toUpperCase();
      const pos = ['1', '2', '3', '4'].indexOf(k) >= 0 ? ['1', '2', '3', '4'].indexOf(k) : LETTERS.indexOf(k);
      if (pos >= 0) choose(order[pos]);
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(attempt.order.length - 1, i + 1));
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const chosen = attempt.answers[id];
  const flagged = attempt.flags.includes(id);

  return (
    <div className="stack">
      <div className="exam-top">
        <div className="row between">
          <strong>{attempt.label}</strong>
          <span className={`timer ${remaining < 5 * 60 * 1000 ? 'low' : ''}`} role="timer" aria-live={remaining < 60000 ? 'assertive' : 'off'} aria-label="Temps restant">
            ⏱ {fmt(remaining)}
          </span>
        </div>
        <div style={{ marginTop: '0.5rem' }}>
          <div className="progress-line" aria-hidden>
            <div style={{ width: `${(answered / attempt.order.length) * 100}%` }} />
          </div>
          <div className="tiny muted" style={{ marginTop: 3 }}>
            {answered}/{attempt.order.length} réponses
          </div>
        </div>
      </div>

      <section className="card qcm fade-in" key={id}>
        <div className="row between small muted">
          <span>
            Question {index + 1} sur {attempt.order.length}
          </span>
          <button className={`chip ${flagged ? 'hors' : ''}`} aria-pressed={flagged} onClick={toggleFlag}>
            {flagged ? '⚑ Marquée pour revoir' : '⚐ Marquer pour revoir'}
          </button>
        </div>
        <div className="qcm-question">{q.question}</div>
        <div className="choices" role="radiogroup" aria-label="Propositions">
          {order.map((idx, pos) => (
            <button key={idx} role="radio" aria-checked={chosen === idx} className={`choice ${chosen === idx ? 'selected' : ''}`} onClick={() => choose(idx)}>
              <span className="letter" aria-hidden>
                {LETTERS[pos]}
              </span>
              <span>{q.choices[idx]}</span>
            </button>
          ))}
        </div>
        <div className="row between">
          <button className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            ← Précédente
          </button>
          {index + 1 < attempt.order.length ? (
            <button className="btn primary" onClick={() => setIndex(index + 1)}>
              Suivante →
            </button>
          ) : (
            <button className="btn primary" onClick={() => setConfirm(true)}>
              Terminer l’examen
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <div className="row between" style={{ marginBottom: '0.6rem' }}>
          <h2 className="small" style={{ margin: 0 }}>
            Aller à la question
          </h2>
          <span className="tiny muted">
            <span className="kbd">A</span>–<span className="kbd">D</span> pour répondre · <span className="kbd">←</span> <span className="kbd">→</span> pour naviguer
          </span>
        </div>
        <div className="qgrid">
          {attempt.order.map((qid, i) => {
            const a = attempt.answers[qid];
            const cls = [a !== undefined && a !== null ? 'answered' : '', i === index ? 'current' : '', attempt.flags.includes(qid) ? 'flagged' : ''].join(' ');
            return (
              <button
                key={qid}
                className={cls}
                onClick={() => setIndex(i)}
                aria-label={`Question ${i + 1}${a !== undefined && a !== null ? ', répondue' : ''}${attempt.flags.includes(qid) ? ', marquée' : ''}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <div className="row between" style={{ marginTop: '0.9rem' }}>
          <div className="row">
            <Link className="btn small ghost" to="/examens">
              Quitter (reprendre plus tard)
            </Link>
            <button
              className="btn small ghost"
              onClick={() => {
                if (window.confirm('Abandonner cet examen ? Vos réponses ne seront pas enregistrées.')) actions.abandonExam();
              }}
            >
              Abandonner
            </button>
          </div>
          <button className="btn small" onClick={() => setConfirm(true)}>
            Terminer l’examen
          </button>
        </div>
      </section>

      {confirm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={() => setConfirm(false)}>
          <div className="card pop" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <h2 id="confirm-title">Terminer l’examen ?</h2>
            <p>
              Vous avez répondu à {answered} question(s) sur {attempt.order.length}.
              {answered < attempt.order.length && ` ${attempt.order.length - answered} question(s) sans réponse compteront comme fausses.`}
              {attempt.flags.length > 0 && ` ${attempt.flags.length} question(s) marquée(s) pour revoir.`}
            </p>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setConfirm(false)}>
                Continuer l’examen
              </button>
              <button className="btn primary" onClick={() => finish(false)}>
                Voir mon résultat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
