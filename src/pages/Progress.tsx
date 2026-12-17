import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heatmap, MeterList, ScoreLine, SegBar } from '../components/charts';
import { SyncCard } from '../components/SyncCard';
import { PageHead } from '../components/ui';
import { CHAPTER_BY_ID, CHAPTERS } from '../data/chapters';
import { QUESTIONS } from '../data/questions';
import { EXAM_RULES, THEMES } from '../data/themes';
import { cardSplit, chaptersRead, globalAcc, themeAcc, weakChapters } from '../lib/stats';
import { actions, streak, useStore, type State } from '../lib/store';
import { disableSync, syncConfigured, useSyncStatus } from '../lib/sync';
import { masterySegments } from './Flashcards';

export function ProgressPage() {
  const state = useStore((s) => s);
  const g = globalAcc(state);
  const split = cardSplit(state);
  const weak = weakChapters(state, 6);
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const sync = useSyncStatus();
  const best = state.exams.length ? Math.max(...state.exams.map((e) => e.score)) : null;

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `prepa-civique-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importData(f: File) {
    f.text()
      .then((t) => {
        const parsed = JSON.parse(t) as State;
        if (parsed.v !== 1) throw new Error('format');
        actions.importState(parsed);
        setMsg('Progression restaurée.');
      })
      .catch(() => setMsg('Fichier invalide : la progression n’a pas été modifiée.'));
  }

  return (
    <div className="stack">
      <PageHead eyebrow="Suivi" title="Ma progression" />

      <section className="card">
        <div className="grid cols-4">
          <div className="stat">
            <span className="label">Bonnes réponses (QCM)</span>
            <span className="hero-figure" style={{ fontSize: '2.4rem' }}>
              {g.rate === null ? '—' : `${Math.round(g.rate * 100)} %`}
            </span>
            <span className="delta">
              {g.correct} sur {g.answers} réponses
            </span>
          </div>
          <div className="stat">
            <span className="label">Questions vues</span>
            <span className="value">
              {g.seen}/{QUESTIONS.length}
            </span>
          </div>
          <div className="stat">
            <span className="label">Fiches lues</span>
            <span className="value">
              {chaptersRead(state)}/{CHAPTERS.length}
            </span>
          </div>
          <div className="stat">
            <span className="label">Meilleur examen blanc</span>
            <span className="value">{best === null ? '—' : `${best}/40`}</span>
            <span className="delta">{streak(state.days) > 0 ? `🔥 ${streak(state.days)} jour(s) d’affilée` : `${state.exams.length} examen(s) passé(s)`}</span>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Examens blancs</h2>
        {state.exams.length ? (
          <ScoreLine
            points={state.exams.map((e) => ({ label: e.label, date: e.date, score: e.score, to: `/resultat/${e.id}` }))}
            max={EXAM_RULES.questions}
            threshold={EXAM_RULES.passScore}
          />
        ) : (
          <p className="muted">
            Aucun examen blanc pour l’instant. <Link to="/examens">Passer un premier examen</Link> pour suivre l’évolution de votre score.
          </p>
        )}
      </section>

      <div className="grid cols-2">
        <section className="card">
          <h2>Réussite par thème</h2>
          <MeterList
            caption="Taux de bonnes réponses par thème"
            mark={0.8}
            markLabel="Seuil de réussite (80 %)"
            rows={THEMES.map((t) => {
              const a = themeAcc(state, t.id);
              return {
                label: `${t.icon} ${t.short}`,
                value: a.rate,
                detail: a.answers ? `${a.correct}/${a.answers} bonnes réponses` : 'Pas encore de réponse',
                to: `/entrainement?theme=${t.id}`,
              };
            })}
          />
        </section>
        <section className="card">
          <h2>Questions découvertes par thème</h2>
          <MeterList
            caption="Part des questions déjà vues par thème"
            rows={THEMES.map((t) => {
              const a = themeAcc(state, t.id);
              return { label: `${t.icon} ${t.short}`, value: a.coverage, detail: `${a.seen}/${a.total} questions vues`, to: `/cours/${t.id}` };
            })}
          />
        </section>
      </div>

      <section className="card">
        <h2>Maîtrise des flashcards</h2>
        <SegBar caption={`Répartition des ${split.reduce((a, b) => a + b, 0)} flashcards par niveau de maîtrise`} segments={masterySegments(split)} unit=" carte(s)" />
      </section>

      <section className="card">
        <h2>Activité</h2>
        <Heatmap days={state.days} />
      </section>

      <section className="card">
        <h2>Chapitres à renforcer</h2>
        {weak.length ? (
          <ul className="list">
            {weak.map((w) => (
              <li key={w.id} className="row between" style={{ padding: '0.55rem 0' }}>
                <Link to={`/fiche/${w.id}`}>{CHAPTER_BY_ID[w.id].title}</Link>
                <span className="small muted">{w.reason}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Rien à signaler pour l’instant : répondez à des QCM et révisez des flashcards pour voir apparaître vos points faibles.</p>
        )}
      </section>

      <SyncCard />

      <section className="card stack" style={{ gap: '0.6rem' }}>
        <h2 style={{ margin: 0 }}>Mes données</h2>
        <p className="small muted" style={{ margin: 0 }}>
          {sync.code
            ? 'La progression est enregistrée sur cet appareil et, sous votre code de synchronisation, en ligne. Vous pouvez aussi en garder une copie dans un fichier.'
            : syncConfigured
              ? 'La progression est enregistrée uniquement sur cet appareil : rien n’est envoyé sur Internet tant que la synchronisation n’est pas activée. Vous pouvez aussi en garder une copie dans un fichier.'
              : 'La progression est enregistrée uniquement dans ce navigateur, sur cet appareil. Aucune donnée n’est envoyée sur Internet. Sauvegardez-la pour la transférer sur un autre appareil.'}
        </p>
        <div className="row">
          <button className="btn small" onClick={exportData}>
            ⬇ Sauvegarder
          </button>
          <button className="btn small" onClick={() => file.current?.click()}>
            ⬆ Restaurer
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importData(f);
              e.target.value = '';
            }}
          />
          <button
            className="btn small ghost"
            onClick={() => {
              const question = sync.code
                ? 'Effacer toute la progression de cet appareil ? La synchronisation sera arrêtée ici (sinon la progression en ligne reviendrait) ; la progression en ligne est conservée.'
                : 'Effacer toute la progression (réponses, flashcards, examens) ?';
              if (window.confirm(question)) {
                if (sync.code) disableSync();
                actions.reset();
                setMsg(sync.code ? 'Progression effacée sur cet appareil ; synchronisation arrêtée.' : 'Progression effacée.');
              }
            }}
          >
            Tout effacer
          </button>
        </div>
        {msg && (
          <div className="small" role="status">
            {msg}
          </div>
        )}
      </section>
    </div>
  );
}
