import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Illustration } from '../components/Illustration';
import { QuizRunner } from '../components/Quiz';
import { RetenirCard } from '../components/Retenir';
import { PageHead, PageRange, PageRef, ThemeChip, KIND_PLURAL } from '../components/ui';
import { CHAPTERS, CHAPTER_BY_ID } from '../data/chapters';
import { SCHEMA_BY_ID } from '../data/institutions';
import { questionsOfChapter } from '../data/questions';
import { THEME_BY_ID } from '../data/themes';
import { EVENTS } from '../data/timeline';
import type { RetenirKind } from '../data/types';
import { hash, rng, shuffle } from '../lib/random';
import { cardSplit, chapterAcc } from '../lib/stats';
import { actions, useStore } from '../lib/store';

const MAP_LABEL: Record<string, string> = {
  regions: 'Carte des régions',
  relief: 'Carte du relief et des fleuves',
  patrimoine: 'Carte du patrimoine',
  villes: 'Carte des villes',
  'outre-mer': 'Carte de l’outre-mer',
};

const KIND_ORDER: RetenirKind[] = ['date', 'personnage', 'principe', 'institution', 'chiffre', 'definition'];

export function ChapterPage() {
  const { chapterId } = useParams();
  const chapter = chapterId ? CHAPTER_BY_ID[chapterId] : undefined;
  const state = useStore((s) => s);
  const [hide, setHide] = useState(false);
  const [quiz, setQuiz] = useState(0);
  const quizIds = useMemo(() => {
    if (!chapter) return [];
    const qs = questionsOfChapter(chapter.id).map((q) => q.id);
    return shuffle(qs, rng(hash(chapter.id + quiz + Date.now()))).slice(0, 10);
  }, [chapter, quiz]);

  if (!chapter) return <Navigate to="/cours" replace />;
  const theme = THEME_BY_ID[chapter.theme];
  const idx = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prev = CHAPTERS[idx - 1];
  const next = CHAPTERS[idx + 1];
  const total = questionsOfChapter(chapter.id).length;
  const acc = chapterAcc(state, chapter.id);
  const split = cardSplit(
    state,
    chapter.retenir.map((r) => r.id),
  );
  const isRead = !!state.read[chapter.id];
  const relatedEvents = chapter.links?.timeline ? EVENTS.filter((e) => e.p.some((p) => p >= chapter.pages[0] && p <= chapter.pages[1])).slice(0, 8) : [];
  const schema = chapter.links?.schema ? SCHEMA_BY_ID[chapter.links.schema] : undefined;
  const grouped = KIND_ORDER.map((k) => ({ kind: k, items: chapter.retenir.filter((r) => r.kind === k) })).filter((g) => g.items.length);

  return (
    <div className={`stack t-${chapter.theme}`}>
      <PageHead
        title={chapter.title}
        crumbs={[
          { to: '/cours', label: 'Cours' },
          { to: `/cours/${theme.id}`, label: theme.short },
        ]}
      >
        <div className="row">
          <ThemeChip theme={chapter.theme} />
          <PageRange range={chapter.pages} />
          {isRead && <span className="chip good">✓ Fiche lue</span>}
        </div>
      </PageHead>

      <section className="card fiche-hero fade-in">
        <div className="stack" style={{ gap: '0.7rem' }}>
          <p style={{ fontSize: '1.05rem', margin: 0 }}>{chapter.intro}</p>
          <div className="row">
            <a className="btn small primary" href="#verifier">
              ✅ Vérifier ma compréhension
            </a>
            <Link className="btn small" to={`/flashcards?chapitre=${chapter.id}`}>
              🃏 {chapter.retenir.length} flashcards
            </Link>
            <a className="btn small" href="#retenir">
              ⭐ À retenir
            </a>
          </div>
          {(chapter.links || relatedEvents.length > 0) && (
            <div className="row small">
              <span className="muted">Pour aller plus loin :</span>
              {chapter.links?.timeline && <Link to="/frise">🕰️ Frise chronologique</Link>}
              {chapter.links?.map && <Link to={`/cartes?vue=${chapter.links.map}`}>🗺️ {MAP_LABEL[chapter.links.map] ?? 'Carte'}</Link>}
              {schema && <Link to={`/institutions?schema=${schema.id}`}>🏛️ Schéma : {schema.title}</Link>}
            </div>
          )}
        </div>
        <Illustration name={chapter.illustration} />
      </section>

      {chapter.sections.map((s, i) => (
        <section key={s.title} className="card fiche-section fade-in" style={{ animationDelay: `${i * 40}ms` }}>
          <div className="row between">
            <h2 style={{ margin: 0 }}>{s.title}</h2>
            <PageRef pages={s.p} />
          </div>
          <ul>
            {s.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
          {s.tip && (
            <div className="callout small" style={{ marginTop: '0.6rem' }}>
              💡 {s.tip}
            </div>
          )}
        </section>
      ))}

      {relatedEvents.length > 0 && (
        <section className="card">
          <h2>Sur la frise</h2>
          <div className="pill-list">
            {relatedEvents.map((e) => (
              <Link key={e.id} className="chip" to={`/frise?evenement=${e.id}`}>
                <strong>{e.year}</strong> {e.title}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="card" id="retenir">
        <div className="row between">
          <h2 style={{ margin: 0 }}>⭐ À retenir absolument</h2>
          <button className="chip" aria-pressed={hide} onClick={() => setHide((h) => !h)}>
            {hide ? 'Afficher les réponses' : 'Masquer les réponses (s’auto-tester)'}
          </button>
        </div>
        <p className="small muted">
          {split[4]} notion(s) maîtrisée(s) sur {chapter.retenir.length} en flashcards. {hide && 'Touchez une réponse floutée pour la révéler.'}
        </p>
        {grouped.map((g) => (
          <div key={g.kind} style={{ marginTop: '0.8rem' }}>
            <h3 className="small muted">{KIND_PLURAL[g.kind]}</h3>
            <div className="retenir-grid">
              {g.items.map((r) => (
                <RetenirCard key={r.id} item={r} hidden={hide} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="card" id="verifier">
        <div className="row between">
          <h2 style={{ margin: 0 }}>✅ Vérifier ma compréhension</h2>
          <span className="small muted">
            {total} questions sur ce chapitre{acc.rate !== null ? ` · ${Math.round(acc.rate * 100)} % de réussite` : ''}
          </span>
        </div>
        <p className="small muted">10 questions tirées au hasard parmi celles du chapitre. La correction et la page du Livret s’affichent après chaque réponse.</p>
        <QuizRunner
          key={quiz}
          ids={quizIds}
          finishLabel="Nouvelle série"
          onFinish={() => {
            actions.markRead(chapter.id);
            setQuiz((n) => n + 1);
          }}
        />
        <div className="row" style={{ marginTop: '0.8rem' }}>
          <Link className="btn small" to={`/entrainement?chapitre=${chapter.id}`}>
            Toutes les questions du chapitre
          </Link>
        </div>
      </section>

      <div className="row between no-print">
        {prev ? (
          <Link className="btn" to={`/fiche/${prev.id}`}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {!isRead && (
          <button className="btn primary" onClick={() => actions.markRead(chapter.id)}>
            ✓ J’ai lu cette fiche
          </button>
        )}
        {next ? (
          <Link className="btn" to={`/fiche/${next.id}`}>
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
