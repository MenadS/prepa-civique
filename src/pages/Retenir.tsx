import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RetenirCard } from '../components/Retenir';
import { KIND_PLURAL, PageHead } from '../components/ui';
import { CHAPTERS } from '../data/chapters';
import { THEMES } from '../data/themes';
import type { RetenirKind, ThemeId } from '../data/types';

const KINDS: RetenirKind[] = ['date', 'personnage', 'principe', 'institution', 'chiffre', 'definition'];

export function RetenirPage() {
  const [params, setParams] = useSearchParams();
  const theme = (params.get('theme') as ThemeId | null) ?? null;
  const kind = (params.get('type') as RetenirKind | null) ?? null;
  const [hide, setHide] = useState(false);
  const [query, setQuery] = useState('');

  function set(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const q = query.trim().toLowerCase();
  const chapters = CHAPTERS.filter((c) => !theme || c.theme === theme)
    .map((c) => ({
      c,
      items: c.retenir.filter((r) => (!kind || r.kind === kind) && (!q || (r.front + ' ' + r.back).toLowerCase().includes(q))),
    }))
    .filter((x) => x.items.length);
  const count = chapters.reduce((n, x) => n + x.items.length, 0);

  return (
    <div className="stack">
      <PageHead eyebrow="Révision express" title="À retenir absolument">
        <p>
          Les connaissances indispensables de chaque chapitre : dates, personnages, principes, institutions, chiffres et définitions. Idéal pour réviser rapidement avant l’examen.
          Masquez les réponses pour vous auto-tester.
        </p>
      </PageHead>

      <div className="card stack" style={{ gap: '0.7rem' }}>
        <div className="pill-list" role="group" aria-label="Filtrer par thème">
          <button className="chip" aria-pressed={!theme} onClick={() => set('theme', null)}>
            Tous les thèmes
          </button>
          {THEMES.map((t) => (
            <button key={t.id} className={`chip t-${t.id}`} aria-pressed={theme === t.id} onClick={() => set('theme', t.id)}>
              <span className="theme-dot" aria-hidden /> {t.short}
            </button>
          ))}
        </div>
        <div className="pill-list" role="group" aria-label="Filtrer par type">
          <button className="chip" aria-pressed={!kind} onClick={() => set('type', null)}>
            Tout
          </button>
          {KINDS.map((k) => (
            <button key={k} className="chip" aria-pressed={kind === k} onClick={() => set('type', k)}>
              {KIND_PLURAL[k]}
            </button>
          ))}
        </div>
        <div className="row between">
          <input
            className="input"
            type="search"
            placeholder="Rechercher (ex. 1958, Sénat, laïcité…)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Rechercher"
          />
          <button className="chip" aria-pressed={hide} onClick={() => setHide((h) => !h)}>
            {hide ? 'Afficher les réponses' : 'Masquer les réponses'}
          </button>
        </div>
        <div className="small muted">
          {count} notion(s) · <Link to={`/flashcards${theme ? `?theme=${theme}` : ''}`}>les réviser en flashcards</Link>
        </div>
      </div>

      {chapters.map(({ c, items }) => (
        <section key={c.id} className={`t-${c.theme}`}>
          <div className="row between" style={{ marginBottom: '0.5rem' }}>
            <h2 style={{ margin: 0 }}>
              <span className="theme-dot" aria-hidden /> {c.title}
            </h2>
            <Link className="small" to={`/fiche/${c.id}`}>
              Ouvrir la fiche →
            </Link>
          </div>
          <div className="retenir-grid">
            {items.map((r) => (
              <RetenirCard key={r.id} item={r} hidden={hide} />
            ))}
          </div>
        </section>
      ))}
      {!count && <p className="muted">Aucune notion ne correspond à ces filtres.</p>}
    </div>
  );
}
