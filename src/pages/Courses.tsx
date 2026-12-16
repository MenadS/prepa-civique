import { Link, Navigate, useParams } from 'react-router-dom';
import { CHAPTERS } from '../data/chapters';
import { questionsOfChapter, questionsOfTheme } from '../data/questions';
import { THEMES, THEME_BY_ID } from '../data/themes';
import type { ThemeId } from '../data/types';
import { cardSplit, chapterAcc, themeAcc } from '../lib/stats';
import { useStore } from '../lib/store';
import { PageHead, PageRange, ProgressLine } from '../components/ui';

export function Courses() {
  const state = useStore((s) => s);
  return (
    <div>
      <PageHead eyebrow="Apprendre" title="Cours et fiches de révision">
        <p>
          Le contenu du Livret du citoyen est organisé selon les cinq thématiques officielles de l’examen civique. Chaque fiche résume l’essentiel, renvoie aux pages du Livret et
          propose des exercices.
        </p>
      </PageHead>
      <div className="grid cols-2">
        {THEMES.map((t) => {
          const chapters = CHAPTERS.filter((c) => c.theme === t.id);
          const read = chapters.filter((c) => state.read[c.id]).length;
          const a = themeAcc(state, t.id);
          const quota = t.subThemes.reduce((n, s) => n + s.quota, 0);
          return (
            <Link key={t.id} to={`/cours/${t.id}`} className={`card theme-card t-${t.id} fade-in`}>
              <div className="row between">
                <span className="theme-icon" aria-hidden>
                  {t.icon}
                </span>
                <span className="chip">{quota} questions à l’examen</span>
              </div>
              <h2 style={{ margin: 0 }}>{t.label}</h2>
              <span className="small muted">
                {chapters.length} fiches · {questionsOfTheme(t.id).length} questions d’entraînement · Livret p. {t.pages[0]} à {t.pages[1]}
              </span>
              <ProgressLine value={read / chapters.length} label={`Fiches lues : ${read} sur ${chapters.length}`} />
              <span className="tiny muted">
                {read}/{chapters.length} fiches lues{a.rate !== null ? ` · ${Math.round(a.rate * 100)} % de bonnes réponses` : ''}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function ThemePage() {
  const { themeId } = useParams();
  const state = useStore((s) => s);
  const theme = THEME_BY_ID[themeId as ThemeId];
  if (!theme) return <Navigate to="/cours" replace />;
  const chapters = CHAPTERS.filter((c) => c.theme === theme.id);
  const split = cardSplit(
    state,
    chapters.flatMap((c) => c.retenir.map((r) => r.id)),
  );
  const totalCards = split.reduce((a, b) => a + b, 0);

  return (
    <div className="stack">
      <PageHead title={theme.label} crumbs={[{ to: '/cours', label: 'Cours' }]} />
      <div className={`theme-band t-${theme.id} fade-in`}>
        <div className="row between">
          <span style={{ fontSize: '2rem' }} aria-hidden>
            {theme.icon}
          </span>
          <span>
            Livret p. {theme.pages[0]} à {theme.pages[1]}
          </span>
        </div>
        <p style={{ margin: '0.6rem 0 0.4rem' }}>À l’examen, ce thème représente :</p>
        <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
          {theme.subThemes.map((s) => (
            <li key={s.id}>
              {s.label} : <strong>{s.quota}</strong> question{s.quota > 1 ? 's' : ''}
              {s.situation ? ' (mises en situation)' : ''}
            </li>
          ))}
        </ul>
      </div>

      <div className="row">
        <Link className="btn primary" to={`/entrainement?theme=${theme.id}`}>
          ✅ QCM sur ce thème
        </Link>
        <Link className="btn" to={`/flashcards?theme=${theme.id}`}>
          🃏 Flashcards ({totalCards})
        </Link>
        <Link className="btn" to={`/retenir?theme=${theme.id}`}>
          ⭐ À retenir
        </Link>
      </div>

      <section className="card">
        <h2>Les fiches</h2>
        <ul className="list">
          {chapters.map((c, i) => {
            const a = chapterAcc(state, c.id);
            return (
              <li key={c.id}>
                <Link to={`/fiche/${c.id}`} className="list-link">
                  <span className="step-num" aria-hidden style={state.read[c.id] ? { background: 'var(--good)', color: '#fff' } : undefined}>
                    {state.read[c.id] ? '✓' : i + 1}
                  </span>
                  <span className="grow">
                    <strong>{c.title}</strong>
                    <br />
                    <span className="small muted">
                      {c.retenir.length} notions à retenir · {questionsOfChapter(c.id).length} questions
                      {a.rate !== null ? ` · ${Math.round(a.rate * 100)} % de réussite` : ''}
                    </span>
                  </span>
                  <PageRange range={c.pages} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
