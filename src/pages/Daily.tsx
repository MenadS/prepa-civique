import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FlashcardDeck } from '../components/FlashcardDeck';
import { QuizRunner } from '../components/Quiz';
import { PageHead, PageRef, Kind } from '../components/ui';
import { CHAPTER_BY_ID, FLASHCARD_BY_ID } from '../data/chapters';
import { buildDaily, DAILY_PLANS, type DailyStep } from '../lib/daily';
import { actions, getState, streak, today, useStore } from '../lib/store';

const STEP_INFO: Record<DailyStep['kind'], { icon: string; text: string }> = {
  notions: { icon: '✨', text: 'Découvrez de nouvelles notions, puis évaluez-vous comme sur une flashcard.' },
  flashcards: { icon: '🃏', text: 'Les cartes arrivées à échéance et celles que vous maîtrisez mal.' },
  erreurs: { icon: '🔁', text: 'Les questions auxquelles vous avez mal répondu récemment.' },
  revision: { icon: '📖', text: 'Des questions déjà réussies, revues après un délai pour ancrer la mémoire.' },
  test: { icon: '🎯', text: 'Un mini-test de validation, en partie lié aux notions du jour.' },
};

function size(step: DailyStep) {
  return 'cards' in step ? step.cards.length : step.questions.length;
}

function NotionsIntro({ ids, onNext }: { ids: string[]; onNext: () => void }) {
  return (
    <div className="stack">
      <p className="small muted">Lisez ces notions, puis passez aux cartes pour vérifier que vous les avez retenues.</p>
      <div className="retenir-grid">
        {ids.map((id) => {
          const c = FLASHCARD_BY_ID[id];
          return (
            <div key={id} className="retenir-item">
              <div className="row between">
                <Kind kind={c.kind} />
                <PageRef pages={c.p} />
              </div>
              <div className="front">{c.front}</div>
              <div className="back">{c.back}</div>
              {c.more && <div className="tiny muted">{c.more}</div>}
              <Link className="tiny" to={`/fiche/${c.chapter}`}>
                {CHAPTER_BY_ID[c.chapter].title}
              </Link>
            </div>
          );
        })}
      </div>
      <div>
        <button className="btn primary" onClick={onNext}>
          Je les ai lues : vérifier avec les cartes →
        </button>
      </div>
    </div>
  );
}

export function DailyPage() {
  const minutes = useStore((s) => s.dailyMinutes);
  const doneToday = useStore((s) => !!s.days[today()]?.s);
  const days = useStore((s) => s.days);
  const [steps, setSteps] = useState<DailyStep[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [notionsRead, setNotionsRead] = useState(false);
  const [testScore, setTestScore] = useState<[number, number] | null>(null);

  function start() {
    setSteps(buildDaily(getState(), minutes));
    setCurrent(0);
    setNotionsRead(false);
    setTestScore(null);
  }

  function next() {
    if (!steps) return;
    if (current + 1 >= steps.length) {
      actions.completeDaily();
      setCurrent(steps.length);
    } else setCurrent(current + 1);
  }

  const preview = buildDaily(getState(), minutes);

  if (!steps) {
    const plan = DAILY_PLANS[minutes];
    return (
      <div className="stack">
        <PageHead eyebrow="Réviser" title="Révision du jour">
          <p>Une séance courte et régulière est la meilleure façon de mémoriser durablement. La séance est composée automatiquement à partir de votre progression.</p>
        </PageHead>
        <section className="card stack">
          <div className="row between">
            <h2 style={{ margin: 0 }}>{doneToday ? 'Séance du jour terminée ✓' : 'Séance du jour'}</h2>
            <div className="segmented" role="group" aria-label="Durée de la séance">
              {([15, 20, 30] as const).map((m) => (
                <button key={m} aria-pressed={minutes === m} onClick={() => actions.setDailyMinutes(m)}>
                  {m} min
                </button>
              ))}
            </div>
          </div>
          <ol className="step-list">
            {preview.map((s, i) => (
              <li key={s.kind}>
                <span className="step-num">{i + 1}</span>
                <span style={{ flex: 1 }}>
                  <strong>
                    {STEP_INFO[s.kind].icon} {s.title}
                  </strong>{' '}
                  <span className="small muted">({size(s)})</span>
                  <br />
                  <span className="small muted">{STEP_INFO[s.kind].text}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="tiny muted" style={{ margin: 0 }}>
            Format {minutes} minutes : jusqu’à {plan.notions} nouvelles notions, {plan.cards} flashcards, {plan.wrong} erreurs, {plan.seen} révisions et {plan.test} questions de
            validation.
          </p>
          <div className="row">
            <button className="btn primary" onClick={start}>
              {doneToday ? 'Refaire une séance' : 'Commencer la séance'}
            </button>
            <span className="small muted">{streak(days) > 0 ? `🔥 ${streak(days)} jour(s) d’affilée` : ''}</span>
          </div>
        </section>
      </div>
    );
  }

  const step = steps[current];
  return (
    <div className="stack">
      <PageHead eyebrow={`Séance de ${minutes} minutes`} title="Révision du jour" />
      <ol className="step-list" aria-label="Étapes de la séance">
        {steps.map((s, i) => (
          <li key={s.kind} className={i < current ? 'done' : i === current ? 'current' : ''}>
            <span className="step-num">{i < current ? '✓' : i + 1}</span>
            <span>
              {STEP_INFO[s.kind].icon} {s.title} <span className="small muted">({size(s)})</span>
            </span>
          </li>
        ))}
      </ol>

      {step ? (
        <section className="card fade-in" key={current}>
          <h2>
            {STEP_INFO[step.kind].icon} {step.title}
          </h2>
          {step.kind === 'notions' && !notionsRead ? (
            <NotionsIntro ids={step.cards} onNext={() => setNotionsRead(true)} />
          ) : step.kind === 'notions' || step.kind === 'flashcards' ? (
            <FlashcardDeck ids={step.cards} onDone={next} doneLabel="Étape suivante →" />
          ) : (
            <QuizRunner
              ids={step.questions}
              salt={today() + step.kind}
              finishLabel={current + 1 >= steps.length ? 'Terminer la séance' : 'Étape suivante →'}
              onFinish={(score, total) => {
                if (step.kind === 'test') setTestScore([score, total]);
                next();
              }}
            />
          )}
          <div style={{ marginTop: '0.8rem' }}>
            <button className="btn small ghost" onClick={next}>
              Passer cette étape
            </button>
          </div>
        </section>
      ) : (
        <section className="card pop stack" role="status">
          <h2>Séance terminée, bravo ! 🎉</h2>
          {testScore && (
            <p>
              Mini-test de validation :{' '}
              <strong>
                {testScore[0]}/{testScore[1]}
              </strong>
              . {testScore[0] / testScore[1] >= 0.8 ? 'Très bien, vous êtes au niveau requis.' : 'Revoyez les fiches proposées dans la correction.'}
            </p>
          )}
          <p className="muted">Revenez demain : les cartes et les questions reviendront au bon moment pour consolider votre mémoire.</p>
          <div className="row">
            <Link className="btn primary" to="/">
              Retour au tableau de bord
            </Link>
            <Link className="btn" to="/examens">
              Passer un examen blanc
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
