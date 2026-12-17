import { Link } from 'react-router-dom';
import { useMe } from '../../collab/auth';
import { KINDS } from '../../collab/kinds';
import { PLAYERS, PLAYER_BY_ID, shortOf } from '../../collab/players';
import { useStandings } from '../../collab/results';
import { ALL_BADGES } from '../../collab/scoring';
import { Emblem } from '../../collab/ui';
import { useActivity } from '../../collab/presence';

export function Scoreboard() {
  const me = useMe();
  const st = useStandings();
  useActivity(me ? 'Consulte le tableau des scores' : null);
  if (me === null)
    return (
      <div className="stack">
        <header className="page-head">
          <div className="eyebrow">OA contre JSK</div>
          <h1>Tableau des scores</h1>
        </header>
        <div className="callout warn">
          Connectez-vous dans le <Link to="/ensemble">mode collaboratif</Link> pour voir le tableau des scores.
        </div>
      </div>
    );
  const ids = PLAYERS.map((p) => p.id);
  const [a, b] = ids;
  const total = (st.players[a]?.wins ?? 0) + (st.players[b]?.wins ?? 0) + st.ties;
  const pa = total ? ((st.players[a]?.wins ?? 0) / total) * 100 : 50;
  const pt = total ? (st.ties / total) * 100 : 0;
  return (
    <div className="stack">
      <div className="breadcrumb">
        <Link to="/ensemble">Mode collaboratif</Link> › Tableau des scores
      </div>
      <header className="page-head">
        <div className="eyebrow">OA contre JSK</div>
        <h1>Tableau des scores</h1>
        <p>
          {st.matches} match(s) disputé(s), {st.ties} nul(s), {st.collective} préparation(s) collective(s).{' '}
          {st.leader ? `${shortOf(st.leader)} mène au classement.` : st.matches ? 'Égalité parfaite au classement !' : 'Le premier match reste à jouer !'}
        </p>
      </header>

      <section className="card scoreboard">
        <div className="sb-head">
          {ids.map((id) => (
            <div key={id} className={`sb-team t-${id}`}>
              <Emblem id={id} size={72} />
              <strong>{PLAYER_BY_ID[id].label}</strong>
              <span className="sb-wins">{st.players[id]?.wins ?? 0}</span>
              <span className="tiny muted">victoire(s)</span>
            </div>
          ))}
        </div>
        {total > 0 && (
          <div className="sb-bar" role="img" aria-label={`Victoires : ${shortOf(a)} ${st.players[a].wins}, nuls ${st.ties}, ${shortOf(b)} ${st.players[b].wins}`}>
            <div className={`t-${a}`} style={{ width: `${pa}%` }} />
            <div className="tie" style={{ width: `${pt}%` }} />
            <div className={`t-${b}`} style={{ flex: 1 }} />
          </div>
        )}
        <div className="table-wrap">
          <table className="result-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Statistique</span>
                </th>
                {ids.map((id) => (
                  <th key={id} scope="col" className={`t-${id}`}>
                    {shortOf(id)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ['Victoires', (id: string) => st.players[id].wins],
                  ['Challenges et jeux disputés', (id: string) => st.players[id].played],
                  ['Taux de réussite', (id: string) => `${st.players[id].rate} %`],
                  ['Bonnes réponses en duo', (id: string) => st.players[id].correct],
                  [
                    'Meilleure performance',
                    (id: string) => {
                      const b = st.players[id].best;
                      return b ? `${b.pct} % · ${b.points} pts (${KINDS[b.kind].label})` : '—';
                    },
                  ],
                  ['Série de victoires en cours', (id: string) => (st.players[id].streak ? `🔥 ${st.players[id].streak}` : '0')],
                  ['Meilleure série', (id: string) => st.players[id].bestStreak],
                ] as [string, (id: string) => React.ReactNode][]
              ).map(([label, f]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {ids.map((id) => (
                    <td key={id}>{st.players[id] ? f(id) : '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Badges et récompenses</h2>
        <div className="badge-grid">
          {ALL_BADGES.map((bd) => (
            <div key={bd.id} className="badge-row">
              <span className="badge-icon" aria-hidden>
                {bd.icon}
              </span>
              <span className="grow">
                <strong>{bd.label}</strong>
                <span className="tiny muted"> — {bd.text}</span>
              </span>
              {ids.map((id) => {
                const has = st.players[id]?.badges.some((x) => x.id === bd.id);
                return (
                  <span key={id} className={`chip ${has ? 'good' : ''}`} title={has ? 'Obtenu' : 'Pas encore'}>
                    {shortOf(id)} {has ? '✓' : '·'}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Historique</h2>
        {st.history.length === 0 ? (
          <p className="muted small">Aucune partie terminée pour l’instant.</p>
        ) : (
          <ul className="list">
            {st.history.slice(0, 60).map((r) => (
              <li key={r.id}>
                <Link className="list-link" to={`/ensemble/session/${r.id}`}>
                  <span aria-hidden>{KINDS[r.kind].icon}</span>
                  <span className="grow">
                    <strong>{KINDS[r.kind].label}</strong>
                    <span className="small muted">
                      {' '}
                      · {r.endedAt ? new Date(r.endedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                    <div className="small">
                      {r.order.map((p) => `${shortOf(p)} ${r.players[p].points} pts (${r.players[p].correct}/${r.total})`).join(' · ')}
                    </div>
                  </span>
                  <span className={`chip ${r.winner ? 'good' : ''}`}>{!r.competitive ? 'révision' : r.tie ? 'nul' : `🏆 ${shortOf(r.winner!)}`}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
