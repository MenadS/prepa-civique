import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMe } from '../../collab/auth';
import { viewOf, type Choice } from '../../collab/content';
import { KINDS } from '../../collab/kinds';
import { PLAYER_BY_ID, shortOf } from '../../collab/players';
import { isOnline, serverNow, useActivity, usePlayers } from '../../collab/presence';
import { useResults } from '../../collab/results';
import { computeResult, funMessage, standings, type SessionResult } from '../../collab/scoring';
import {
  acceptSession,
  advance,
  cancelSession,
  closeRunSession,
  createSession,
  declineSession,
  endCollective,
  finishRun,
  propose,
  sendMessage,
  setReady,
  startRun,
  startSession,
  submitAnswer,
  updateLobbyConfig,
  useAnswers,
  useMessages,
  useRuns,
  useSession,
  type Answer,
  type Run,
  type Session,
} from '../../collab/sessions';
import { Countdown, Emblem, Explanation, ItemPlayer, PresenceBadge, ScorePill, formatDuration, useNow, type Marks } from '../../collab/ui';
import { PLAYERS } from '../../collab/players';
import { ConfigForm } from './ConfigForm';

/** Délai avant de passer à la question suivante (correction visible) et délai de secours de l’appareil invité. */
const REVEAL_MS = 3500;
const FALLBACK_MS = 4000;

export function SessionPage() {
  const { id } = useParams();
  const me = useMe();
  const { session: s, fromCache } = useSession(id);
  const answers = useAnswers(id);
  const { runs, loaded: runsLoaded } = useRuns(id);
  useActivity(s && me ? `${KINDS[s.kind]?.label ?? 'Partie'} en cours` : null);

  if (me === undefined || s === undefined) return <p className="muted">Chargement de la partie…</p>;
  if (!me)
    return (
      <div className="callout warn">
        Connectez-vous d’abord dans le <Link to="/ensemble">mode collaboratif</Link>.
      </div>
    );
  if (s === null || !s.players.includes(me.id))
    return (
      <div className="stack">
        <div className="callout warn">Partie introuvable (ou pas encore reçue : vérifiez la connexion Internet).</div>
        <Link className="btn" to="/ensemble">
          Retour au mode collaboratif
        </Link>
      </div>
    );

  const def = KINDS[s.kind];
  const partner = s.players.find((p) => p !== me.id)!;
  let body: React.ReactNode;
  if (s.status === 'finished') body = <Results s={s} answers={answers} runs={runs} meId={me.id} />;
  else if (s.status === 'declined' || s.status === 'cancelled')
    body = (
      <div className="card stack">
        <p style={{ margin: 0 }}>{s.status === 'declined' ? `${shortOf(partner)} a refusé l’invitation.` : 'Cette partie a été annulée.'}</p>
        <Link className="btn" to="/ensemble">
          Retour au mode collaboratif
        </Link>
      </div>
    );
  else if (s.mode === 'async' && (s.status === 'running' || (s.status === 'invited' && s.host === me.id)))
    body = <RunPlay s={s} answers={answers} runs={runs} runsLoaded={runsLoaded} meId={me.id} />;
  else if (s.status === 'invited') body = s.host === me.id ? <Waiting s={s} partner={partner} /> : <Invitation s={s} />;
  else if (s.status === 'lobby') body = <Lobby s={s} meId={me.id} />;
  else if (s.mode === 'step') body = <StepPlay s={s} answers={answers} meId={me.id} />;
  else body = <RunPlay s={s} answers={answers} runs={runs} runsLoaded={runsLoaded} meId={me.id} />;

  return (
    <div className="stack session-page">
      <div className="breadcrumb">
        <Link to="/ensemble">Mode collaboratif</Link> › {def.label}
      </div>
      <header className="session-head">
        <h1>
          <span aria-hidden>{def.icon}</span> {s.title || def.label}
        </h1>
        {(s.pending || fromCache) && (
          <span className="chip hors" role="status">
            {s.pending ? '⏳ En attente de connexion' : '📴 Hors connexion'}
          </span>
        )}
      </header>
      {body}
    </div>
  );
}

/* ——— Invitation ——— */

function Waiting({ s, partner }: { s: Session; partner: string }) {
  const players = usePlayers();
  return (
    <section className="card stack center-text">
      <Emblem id={partner} size={72} />
      <h2 style={{ margin: 0 }}>Invitation envoyée à {shortOf(partner)}</h2>
      <PresenceBadge id={partner} player={players[partner]} />
      <p className="muted small" style={{ margin: 0 }}>
        {isOnline(players[partner]) ? `${shortOf(partner)} reçoit l’invitation à l’instant.` : `${shortOf(partner)} la verra à sa prochaine ouverture de l’application.`}
      </p>
      <div className="pulse" aria-hidden />
      <button className="btn" onClick={() => void cancelSession(s).catch(() => undefined)}>
        Annuler l’invitation
      </button>
    </section>
  );
}

function Invitation({ s }: { s: Session }) {
  const def = KINDS[s.kind];
  return (
    <section className="card stack center-text">
      <Emblem id={s.host} size={72} />
      <h2 style={{ margin: 0 }}>
        {shortOf(s.host)} vous défie : {def.label}
      </h2>
      <ConfigSummary s={s} />
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn primary big" onClick={() => void acceptSession(s).catch(() => undefined)}>
          Accepter
        </button>
        <button className="btn" onClick={() => void declineSession(s).catch(() => undefined)}>
          Refuser
        </button>
      </div>
    </section>
  );
}

function ConfigSummary({ s }: { s: Session }) {
  const c = s.config;
  const parts: string[] = [];
  if (s.kind === 'associer') parts.push(`${c.count} manches`);
  else if (s.items.length || c.count) parts.push(`${s.items.length || c.count} questions`);
  if (s.mode === 'step') parts.push(c.sec ? `${c.sec} s par ${s.kind === 'associer' ? 'manche' : 'question'}` : 'sans limite de temps');
  else parts.push(c.total ? `${Math.round(c.total / 60)} min pour répondre` : 'sans limite de temps');
  if (s.kind !== 'devine' && s.kind !== 'associer') parts.push(`difficulté ${c.difficulty}`);
  if (c.themes.length) parts.push(`${c.themes.length} thème(s)`);
  if (c.speed) parts.push('bonus de rapidité');
  if (s.kind === 'collective') parts.push(c.answerMode === 'together' ? 'réponse commune' : 'chacun répond');
  return <p className="muted small" style={{ margin: 0 }}>{parts.join(' · ')}</p>;
}

/* ——— Salle d’attente ——— */

function Lobby({ s, meId }: { s: Session; meId: string }) {
  const players = usePlayers();
  const iAmReady = !!s.ready[meId];
  const allReady = s.players.every((p) => s.ready[p]);
  // L’hôte lance la partie ; l’autre appareil ne le fait qu’en secours (hôte déconnecté).
  useEffect(() => {
    if (!allReady) return;
    const t = setTimeout(() => void startSession(s).catch(() => undefined), s.host === meId ? 0 : FALLBACK_MS);
    return () => clearTimeout(t);
  }, [allReady, s, meId]);
  return (
    <div className="lobby-grid">
      <section className="card stack">
        <h2 style={{ margin: 0 }}>Salle d’attente</h2>
        <div className="lobby-players">
          {s.players.map((p) => (
            <div key={p} className={`lobby-player t-${p}`}>
              <Emblem id={p} size={52} />
              <strong>{PLAYER_BY_ID[p]?.label ?? p}</strong>
              {p === meId ? <span className="tiny muted">vous</span> : <PresenceBadge id={p} player={players[p]} />}
              <span className={`chip ${s.ready[p] ? 'good' : ''}`}>{s.ready[p] ? '✓ Prêt' : 'Pas encore prêt'}</span>
            </div>
          ))}
        </div>
        {s.kind === 'collective' ? (
          <>
            <p className="small muted" style={{ margin: 0 }}>
              Choisissez ensemble : chacun peut modifier les réglages (tout changement demande de reconfirmer « Prêt »).
            </p>
            <ConfigForm kind="collective" mode="step" config={s.config} onChange={(c) => void updateLobbyConfig(s, c).catch(() => undefined)} />
          </>
        ) : (
          <ConfigSummary s={s} />
        )}
        <div className="row">
          <button className={`btn big ${iAmReady ? '' : 'primary'}`} onClick={() => void setReady(s, !iAmReady).catch(() => undefined)}>
            {iAmReady ? 'Je ne suis plus prêt' : '✓ Je suis prêt'}
          </button>
          <button className="btn ghost" onClick={() => void cancelSession(s).catch(() => undefined)}>
            Quitter
          </button>
        </div>
        {iAmReady && !allReady && <p className="small muted" style={{ margin: 0 }}>La partie démarre dès que les deux joueurs sont prêts.</p>}
      </section>
      {s.kind === 'collective' && <Chat s={s} meId={meId} />}
    </div>
  );
}

/* ——— Partie question par question (Quiz Battle, jeux, préparation collective) ——— */

function marksFor(answers: Answer[], i: number): Marks {
  const m: Marks = {};
  for (const a of answers) if (a.i === i && typeof a.choice === 'number' && a.p !== 'team') (m[a.choice] ??= []).push(a.p);
  return m;
}

function StepPlay({ s, answers, meId }: { s: Session; answers: Answer[]; meId: string }) {
  const now = useNow();
  const players = usePlayers();
  const i = s.current;
  const item = s.items[i];
  const view = useMemo(() => viewOf(item), [item]);
  const together = s.config.answerMode === 'together';
  const collective = s.kind === 'collective';
  const partner = s.players.find((p) => p !== meId)!;
  const mine = answers.find((a) => a.i === i && (a.p === meId || (together && a.p === 'team')));
  const theirs = answers.find((a) => a.i === i && a.p === partner);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [peek, setPeek] = useState(false);
  const [late, setLate] = useState(false);
  useEffect(() => {
    setPicked(null);
    setPeek(false);
    setLate(false);
  }, [i]);

  const deadline = s.config.sec > 0 && s.qStart ? s.qStart + s.config.sec * 1000 : null;
  const timeUp = deadline !== null && now >= deadline;
  const everyone = together ? !!mine : !!mine && !!theirs;
  const reveal = everyone || timeUp || (collective && peek && !!mine);

  // Question suivante automatique (jeux) : l’hôte avance ; l’autre appareil prend le relais s’il ne le fait pas.
  const leader = s.host === meId;
  useEffect(() => {
    if (collective || !reveal) return;
    let r: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(
      () => {
        void advance(s, i).catch(() => undefined);
        r = setInterval(() => void advance(s, i).catch(() => undefined), 2500);
      },
      REVEAL_MS + (leader ? 0 : FALLBACK_MS),
    );
    return () => {
      clearTimeout(t);
      clearInterval(r);
    };
  }, [reveal, i, collective, s, leader]);

  function choose(c: Choice) {
    if (mine || timeUp) return;
    if (together) {
      void propose(s, c).catch(() => undefined);
      return;
    }
    setPicked(c);
    submitAnswer(s, i, c).catch(() => setLate(true));
  }
  function validateTogether() {
    if (!s.proposal || s.proposal.i !== i) return;
    submitAnswer(s, i, s.proposal.choice, true).catch(() => setLate(true));
  }

  const live = computeResult(s, answers);
  const showScores = s.config.liveScore || collective;
  const chosen = mine?.choice ?? (together ? null : picked);
  const firstCorrect = reveal && !together ? fastest(answers, i, s) : null;
  const myCorrect = mine ? mine.correct : null;

  return (
    <div className={collective ? 'lobby-grid' : 'stack'}>
      <div className="stack">
        <div className="play-head">
          {s.players.map((p) => (
            <ScorePill
              key={p}
              id={p}
              points={showScores ? live.players[p].points : '–'}
              sub={p === meId ? 'vous' : answers.some((a) => a.i === i && a.p === p) ? 'a répondu ✓' : isOnline(players[p]) ? 'réfléchit…' : 'hors ligne'}
              active={p === meId}
            />
          ))}
        </div>
        <div className="row between small muted">
          <span>
            Question {i + 1} / {s.items.length}
          </span>
          {collective && together && <span>🤝 Réponse commune</span>}
        </div>
        {deadline !== null && !reveal && <Countdown deadline={deadline} totalMs={s.config.sec * 1000} />}
        <section className="card">
          <ItemPlayer
            item={item}
            view={view}
            chosen={together ? (mine?.choice ?? null) : chosen}
            reveal={reveal}
            disabled={timeUp}
            onChoose={choose}
            marks={reveal ? marksFor(answers, i) : undefined}
            proposal={together && s.proposal?.i === i ? s.proposal : null}
          />
          {together && !mine && !timeUp && (
            <div className="row" style={{ marginTop: '0.8rem' }}>
              <button className="btn primary" disabled={!s.proposal || s.proposal.i !== i} onClick={validateTogether}>
                ✓ Valider la réponse commune
              </button>
              <span className="small muted">Proposez une réponse, discutez-en, puis l’un de vous valide.</span>
            </div>
          )}
          {!reveal && mine && !together && (
            <p className="small muted" style={{ marginTop: '0.8rem' }}>
              Réponse enregistrée{mine.pending ? ' (envoi en cours…)' : ''}. En attente de {shortOf(partner)}…
              {collective && (
                <button className="btn small ghost" onClick={() => setPeek(true)}>
                  Voir la correction
                </button>
              )}
            </p>
          )}
          {late && <div className="callout warn small">Réponse arrivée trop tard : le temps était écoulé.</div>}
        </section>
        {reveal && (
          <>
            {firstCorrect && (
              <div className="callout good small fade-in">
                ⚡ <strong>{shortOf(firstCorrect)}</strong> a trouvé la bonne réponse en premier
                {s.kind === 'rapide' ? ' : +100 points !' : s.config.speed ? ' : +50 points de rapidité.' : '.'}
              </div>
            )}
            {item.t !== 'asso' && <Explanation view={view} correct={together ? mine?.correct ?? false : myCorrect} />}
            {collective ? (
              <div className="row">
                <button className="btn primary big" onClick={() => void advance(s, i).catch(() => undefined)}>
                  {i + 1 < s.items.length ? 'Question suivante →' : 'Voir le bilan'}
                </button>
              </div>
            ) : (
              <p className="small muted">Question suivante dans un instant…</p>
            )}
          </>
        )}
        {collective && (
          <button className="btn ghost small" onClick={() => void endCollective(s).catch(() => undefined)}>
            Terminer la séance maintenant
          </button>
        )}
      </div>
      {collective && <Chat s={s} meId={meId} />}
    </div>
  );
}

function fastest(answers: Answer[], i: number, s: Session): string | null {
  if (!(s.config.speed || s.kind === 'rapide')) return null;
  const ok = answers.filter((a) => a.i === i && a.correct && a.at !== null && a.p !== 'team').sort((a, b) => a.at! - b.at!);
  return ok[0]?.p ?? null;
}

/* ——— Challenge simultané (départ commun) ou différé : chacun à son rythme ——— */

function RunPlay({ s, answers, runs, runsLoaded, meId }: { s: Session; answers: Answer[]; runs: Record<string, Run>; runsLoaded: boolean; meId: string }) {
  const now = useNow(500);
  const players = usePlayers();
  const partner = s.players.find((p) => p !== meId)!;
  const myRun = runs[meId];
  const mine = answers.filter((a) => a.p === meId);
  const answered = new Set(mine.map((a) => a.i));
  const start = s.mode === 'race' ? s.qStart : myRun?.startedAt ?? null;
  const deadline = start !== null && s.config.total > 0 ? start + s.config.total * 1000 : null;
  const timeUp = deadline !== null && now >= deadline;
  const next = s.items.findIndex((_, i) => !answered.has(i));
  const finished = !!myRun?.finishedAt;
  const done = finished || next === -1 || timeUp;
  const started = s.mode === 'race' || !!myRun;
  const [late, setLate] = useState(false);
  const finishing = useRef(false);

  // Fin de ma partie : enregistrée sur le serveur (une seule fois).
  useEffect(() => {
    if (!done || finished || finishing.current || !runsLoaded) return;
    if (s.mode === 'async' && !myRun) return;
    finishing.current = true;
    const go = async () => {
      if (!myRun) await startRun(s);
      await finishRun(s);
    };
    go().catch(() => (finishing.current = false));
  }, [done, finished, runsLoaded, myRun, s]);

  // Clôture de la session quand les deux ont fini (ou temps écoulé / challenge expiré).
  const partnerDone = !!runs[partner]?.finishedAt;
  const raceOver = s.mode === 'race' && s.qStart !== null && serverNow() > s.qStart + (s.config.total + 6) * 1000;
  const expired = s.mode === 'async' && serverNow() > s.expiresAt;
  const over = (finished && partnerDone) || raceOver || expired;
  useEffect(() => {
    if (!over) return;
    const t = setTimeout(() => void closeRunSession(s).catch(() => undefined), s.host === meId ? 0 : FALLBACK_MS);
    return () => clearTimeout(t);
  }, [over, s, meId]);

  const live = computeResult(s, answers, runs);
  // Score provisoire : seulement en challenge simultané et si l’option est choisie (jamais en différé).
  const showScore = s.mode === 'race' && s.config.liveScore;
  const theirCount = answers.filter((a) => a.p === partner).length;
  const partnerStatus = partnerDone
    ? 'a terminé'
    : s.mode === 'async' && !runs[partner]
      ? 'n’a pas encore commencé'
      : isOnline(players[partner])
        ? `répond à la question ${Math.min(theirCount + 1, s.items.length)}`
        : 'hors ligne';

  if (!started)
    return (
      <section className="card stack center-text">
        <h2 style={{ margin: 0 }}>Prêt(e) ?</h2>
        <ConfigSummary s={s} />
        <p className="small muted" style={{ margin: 0 }}>
          Les bonnes réponses ne s’afficheront qu’à la fin, quand les deux joueurs auront terminé. Le chrono démarre au clic.
        </p>
        {s.status === 'invited' && <p className="small">{shortOf(partner)} n’a pas encore accepté : vous pouvez jouer votre partie dès maintenant.</p>}
        <button className="btn primary big" onClick={() => void startRun(s).catch(() => undefined)}>
          ▶ Commencer ma partie
        </button>
      </section>
    );

  const item = next >= 0 ? s.items[next] : null;
  return (
    <div className="stack">
      <div className="play-head">
        <ScorePill id={meId} points={showScore ? live.players[meId].points : '–'} sub={`vous · ${answered.size}/${s.items.length}`} active />
        <ScorePill id={partner} points={showScore ? live.players[partner].points : '–'} sub={`${theirCount}/${s.items.length} · ${partnerStatus}`} />
      </div>
      {!showScore && <p className="tiny muted" style={{ margin: 0 }}>Scores et correction affichés à la fin, quand les deux joueurs ont terminé.</p>}
      {deadline !== null && !done && <Countdown deadline={deadline} totalMs={s.config.total * 1000} />}
      {!done && item ? (
        <section className="card">
          <div className="row between small muted" style={{ marginBottom: '0.5rem' }}>
            <span>
              Question {next + 1} / {s.items.length}
            </span>
            <button
              className="btn small ghost"
              onClick={() => {
                if (confirm('Terminer maintenant ? Les questions restantes compteront sans réponse.')) {
                  finishing.current = true;
                  (myRun ? finishRun(s) : startRun(s).then(() => finishRun(s))).catch(() => (finishing.current = false));
                }
              }}
            >
              Terminer
            </button>
          </div>
          <RunQuestion key={next} s={s} i={next} onLate={() => setLate(true)} />
          {late && <div className="callout warn small">Une réponse est arrivée trop tard.</div>}
        </section>
      ) : (
        <section className="card stack center-text">
          <h2 style={{ margin: 0 }}>Partie terminée ✓</h2>
          <p className="muted" style={{ margin: 0 }}>
            {answered.size} réponse(s) enregistrée(s){timeUp && answered.size < s.items.length ? ' — temps écoulé' : ''}.
          </p>
          {!partnerDone && (
            <p className="small" style={{ margin: 0 }}>
              En attente de {shortOf(partner)} ({partnerStatus}). La correction et le classement s’afficheront quand {shortOf(partner)} aura terminé
              {s.mode === 'race' ? ' ou à la fin du temps.' : '.'}
            </p>
          )}
          <Link className="btn" to="/ensemble">
            Retour au mode collaboratif
          </Link>
        </section>
      )}
    </div>
  );
}

/** Une question du challenge : la réponse est enregistrée sans afficher la correction. */
function RunQuestion({ s, i, onLate }: { s: Session; i: number; onLate: () => void }) {
  const item = s.items[i];
  const view = useMemo(() => viewOf(item), [item]);
  const [picked, setPicked] = useState<Choice | null>(null);
  return (
    <div className="fade-in">
      <ItemPlayer
        item={item}
        view={view}
        chosen={picked}
        reveal={false}
        onChoose={(c) => {
          setPicked(c);
          submitAnswer(s, i, c).catch(onLate);
        }}
      />
    </div>
  );
}

/* ——— Résultats ——— */

function Results({ s, answers, runs, meId }: { s: Session; answers: Answer[]; runs: Record<string, Run>; meId: string }) {
  const navigate = useNavigate();
  const all = useResults();
  const result = useMemo(() => computeResult(s, answers, runs), [s, answers, runs]);
  const ids = PLAYERS.map((p) => p.id);
  const before = useMemo(() => standings(all.filter((r) => r.id !== s.id), ids), [all, s.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const after = useMemo(() => standings([...all.filter((r) => r.id !== s.id), result], ids), [all, s.id, result]); // eslint-disable-line react-hooks/exhaustive-deps
  const message = funMessage(result, before, after, shortOf);
  const partner = s.players.find((p) => p !== meId)!;
  const iWon = result.winner === meId;

  function rematch() {
    const { id } = createSession({ kind: s.kind, mode: s.mode, title: s.title, opponent: partner, config: s.config, rematchOf: s.id });
    navigate(`/ensemble/session/${id}`);
  }

  return (
    <div className="stack">
      <section className={`card result-banner ${iWon ? 'win' : ''} fade-in`}>
        {result.winner ? <Emblem id={result.winner} size={84} /> : <div className="tie-emblems">{s.players.map((p) => <Emblem key={p} id={p} size={56} />)}</div>}
        <h2 style={{ margin: 0 }}>
          {!result.competitive
            ? s.kind === 'collective'
              ? 'Séance terminée'
              : 'Partie terminée'
            : result.tie
              ? 'Match nul !'
              : `${shortOf(result.winner!)} remporte ${s.kind === 'challenge' ? 'le challenge' : 'la partie'} !`}
        </h2>
        <p className="result-message">{message}</p>
        {iWon && <div className="burst" aria-hidden />}
      </section>

      <section className="card">
        <h2>Résultats</h2>
        <ResultTable result={result} s={s} />
      </section>

      <section className="card">
        <h2>Correction</h2>
        <ol className="correction">
          {s.items.map((item, i) => {
            const v = viewOf(item);
            return (
              <li key={i}>
                <div className="correction-q">{v.sub ? `${v.prompt} — ${v.sub}` : v.prompt}</div>
                <div className="small">
                  Réponse : <strong>{v.answer}</strong>
                </div>
                <div className="row small">
                  {s.players.map((p) => {
                    const a = answers.find((x) => x.i === i && (x.p === p || x.p === 'team'));
                    return (
                      <span key={p} className={`chip ${a ? (a.correct ? 'good' : 'bad') : ''}`}>
                        {shortOf(p)} : {a ? (a.correct ? '✓' : '✗') : 'sans réponse'}
                      </span>
                    );
                  })}
                  {v.chapter && (
                    <Link className="chip" to={`/fiche/${v.chapter}`}>
                      Revoir la fiche
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="row">
        {s.kind !== 'daily' && (
          <button className="btn primary big" onClick={rematch}>
            🔁 Rejouer
          </button>
        )}
        <Link className="btn" to="/ensemble/tableau">
          📊 Tableau des scores
        </Link>
        <Link className="btn ghost" to="/ensemble">
          Retour
        </Link>
      </div>
    </div>
  );
}

export function ResultTable({ result, s }: { result: SessionResult; s: Session }) {
  const rows: [string, (p: string) => React.ReactNode][] = [
    ['Bonnes réponses', (p) => result.players[p].correct],
    ['Mauvaises réponses', (p) => result.players[p].wrong],
    ['Sans réponse', (p) => result.players[p].unanswered],
    ['Réussite', (p) => `${result.players[p].pct} %`],
    [s.mode === 'step' ? 'Durée de la partie' : 'Temps utilisé', (p) => formatDuration(result.players[p].timeMs)],
    ['Bonus', (p) => `+${result.players[p].bonus}`],
    ['Score total', (p) => <strong>{result.players[p].points}</strong>],
  ];
  return (
    <div className="table-wrap">
      <table className="result-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Mesure</span>
            </th>
            {result.order.map((p, rank) => (
              <th key={p} scope="col" className={`t-${p}`}>
                {result.competitive && !result.tie ? (rank === 0 ? '🥇 ' : '🥈 ') : ''}
                {shortOf(p)}
                {!result.players[p].played && <div className="tiny muted">n’a pas joué</div>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, f]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {result.order.map((p) => (
                <td key={p}>{f(p)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ——— Discussion ——— */

function Chat({ s, meId }: { s: Session; meId: string }) {
  const messages = useMessages(s.id);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Ne pas renvoyer la valeur de scrollIntoView (une promesse dans les navigateurs récents).
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length]);
  const quick = ['Je pense que c’est la A', 'Tu es sûr(e) ?', 'Bien joué !', 'On relit la fiche ?'];
  function send(t: string) {
    if (!t.trim()) return;
    void sendMessage(s, t).catch(() => undefined);
    setText('');
  }
  return (
    <aside className="card chat" aria-label="Discussion">
      <h3 style={{ margin: 0 }}>💬 Discussion</h3>
      <div className="chat-list" aria-live="polite">
        {messages.length === 0 && <p className="tiny muted">Échangez vos raisonnements ici.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.p === meId ? 'mine' : ''} t-${m.p}`}>
            <span className="msg-who">{shortOf(m.p)}</span>
            <span>{m.text}</span>
            {m.pending && <span className="tiny muted"> ⏳</span>}
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="row quick">
        {quick.map((q) => (
          <button key={q} className="chip" onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Votre message…" aria-label="Message" />
        <button className="btn primary small" disabled={!text.trim()}>
          Envoyer
        </button>
      </form>
    </aside>
  );
}
