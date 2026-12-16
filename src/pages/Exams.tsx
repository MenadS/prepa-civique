import { Link, useNavigate } from 'react-router-dom';
import { PageHead } from '../components/ui';
import { EXAM_RULES, THEMES } from '../data/themes';
import { FIXED_EXAMS } from '../lib/exam';
import { useStore } from '../lib/store';

function fmtDuration(s: number) {
  const m = Math.floor(s / 60);
  return `${m} min ${String(s % 60).padStart(2, '0')} s`;
}

export function ExamsPage() {
  const state = useStore((s) => s);
  const navigate = useNavigate();
  const best = (examId: string) => {
    const list = state.exams.filter((e) => e.examId === examId);
    return list.length ? Math.max(...list.map((e) => e.score)) : null;
  };
  const history = state.exams.slice().reverse();

  return (
    <div className="stack">
      <PageHead eyebrow="Simulateur" title="Examens blancs">
        <p>Entraînez-vous dans les conditions de l’examen civique pour la naturalisation.</p>
      </PageHead>

      <section className="card">
        <h2>Le format de l’examen</h2>
        <div className="grid cols-4">
          <div className="stat">
            <span className="label">Questions</span>
            <span className="value">{EXAM_RULES.questions}</span>
            <span className="delta">
              {EXAM_RULES.connaissance} de connaissances + {EXAM_RULES.situation} mises en situation
            </span>
          </div>
          <div className="stat">
            <span className="label">Durée maximale</span>
            <span className="value">{EXAM_RULES.minutes} min</span>
            <span className="delta">questionnaire en français</span>
          </div>
          <div className="stat">
            <span className="label">Propositions</span>
            <span className="value">{EXAM_RULES.choices}</span>
            <span className="delta">une seule bonne réponse</span>
          </div>
          <div className="stat">
            <span className="label">Pour réussir</span>
            <span className="value">
              {EXAM_RULES.passScore}/{EXAM_RULES.questions}
            </span>
            <span className="delta">{EXAM_RULES.passPercent} % de bonnes réponses</span>
          </div>
        </div>
        <details className="table-view">
          <summary>Répartition des 40 questions par thème</summary>
          <table className="data">
            <thead>
              <tr>
                <th>Thème</th>
                <th>Sous-thème</th>
                <th className="num">Questions</th>
              </tr>
            </thead>
            <tbody>
              {THEMES.flatMap((t) =>
                t.subThemes.map((s, i) => (
                  <tr key={t.id + s.id}>
                    <td>{i === 0 ? t.label : ''}</td>
                    <td>{s.label}</td>
                    <td className="num">{s.quota}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
          <p className="tiny muted">Répartition fixée par l’arrêté du 10 octobre 2025 (voir Sources).</p>
        </details>
      </section>

      {state.attempt && (
        <div className="callout warn row between">
          <span>
            <strong>Examen en cours :</strong> {state.attempt.label}
          </span>
          <Link className="btn small" to={`/examen/${state.attempt.examId}`}>
            Reprendre
          </Link>
        </div>
      )}

      <section>
        <h2>Examens blancs</h2>
        <p className="small muted">
          {FIXED_EXAMS.length} examens différents : aucune question n’est commune à deux examens blancs, et chacun respecte la répartition officielle par thème.
        </p>
        <div className="grid cols-3">
          {FIXED_EXAMS.map((e) => {
            const b = best(e.id);
            return (
              <div key={e.id} className="card stack" style={{ gap: '0.5rem' }}>
                <div className="row between">
                  <strong>{e.label}</strong>
                  {b !== null && (
                    <span className={`pass-badge ${b >= EXAM_RULES.passScore ? 'ok' : 'ko'}`}>
                      {b >= EXAM_RULES.passScore ? '✓' : '✗'} {b}/40
                    </span>
                  )}
                </div>
                <span className="small muted">{b === null ? 'Pas encore passé' : 'Meilleur score'}</span>
                <Link className="btn primary small" to={`/examen/${e.id}`}>
                  {b === null ? 'Commencer' : 'Repasser'}
                </Link>
              </div>
            );
          })}
          <div className="card stack" style={{ gap: '0.5rem', borderStyle: 'dashed' }}>
            <strong>Examen aléatoire</strong>
            <span className="small muted">Un tirage nouveau à chaque fois, qui privilégie les questions jamais vues et celles que vous avez ratées.</span>
            <button className="btn small" onClick={() => navigate(`/examen/aleatoire-${Date.now() % 1000000000}`)}>
              Générer un examen
            </button>
          </div>
        </div>
      </section>

      {history.length > 0 && (
        <section className="card">
          <div className="row between">
            <h2 style={{ margin: 0 }}>Historique</h2>
            <Link className="small" to="/progression">
              Courbe de progression →
            </Link>
          </div>
          <table className="data">
            <thead>
              <tr>
                <th>Date</th>
                <th>Examen</th>
                <th className="num">Score</th>
                <th className="num">Durée</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {history.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.date).toLocaleDateString('fr-FR')}</td>
                  <td>{r.label}</td>
                  <td className="num">
                    <span className={`pass-badge ${r.score >= EXAM_RULES.passScore ? 'ok' : 'ko'}`}>
                      {r.score}/{r.total}
                    </span>
                  </td>
                  <td className="num">{fmtDuration(r.duration)}</td>
                  <td>
                    <Link to={`/resultat/${r.id}`}>Bilan</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
