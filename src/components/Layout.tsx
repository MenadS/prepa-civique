import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

const SECTIONS = [
  {
    title: 'Apprendre',
    links: [
      { to: '/', label: 'Tableau de bord', icon: '🏠', end: true },
      { to: '/cours', label: 'Cours et fiches', icon: '📚' },
      { to: '/retenir', label: 'À retenir absolument', icon: '⭐' },
    ],
  },
  {
    title: 'Réviser',
    links: [
      { to: '/revision-du-jour', label: 'Révision du jour', icon: '☀️' },
      { to: '/flashcards', label: 'Flashcards', icon: '🃏' },
      { to: '/entrainement', label: 'QCM d’entraînement', icon: '✅' },
      { to: '/examens', label: 'Examens blancs', icon: '⏱️' },
    ],
  },
  {
    title: 'Explorer',
    links: [
      { to: '/frise', label: 'Frise chronologique', icon: '🕰️' },
      { to: '/cartes', label: 'Cartes de France', icon: '🗺️' },
      { to: '/institutions', label: 'Schémas des institutions', icon: '🏛️' },
    ],
  },
  {
    title: 'Suivi',
    links: [
      { to: '/progression', label: 'Ma progression', icon: '📈' },
      { to: '/sources', label: 'Sources et méthode', icon: 'ℹ️' },
    ],
  },
];

const TABS = [
  { to: '/', label: 'Accueil', icon: '🏠', end: true },
  { to: '/cours', label: 'Cours', icon: '📚' },
  { to: '/reviser', label: 'Réviser', icon: '🃏' },
  { to: '/examens', label: 'Examens', icon: '⏱️' },
  { to: '/explorer', label: 'Explorer', icon: '🧭' },
];

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="app">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden>
            PC
          </span>
          <span>
            Prépa Civique
            <small>Examen civique · naturalisation</small>
          </span>
        </Link>
        <nav aria-label="Navigation principale">
          {SECTIONS.map((s) => (
            <div key={s.title}>
              <div className="nav-title">{s.title}</div>
              {s.links.map((l) => (
                <NavLink key={l.to} to={l.to} end={'end' in l ? l.end : false}>
                  <span aria-hidden>{l.icon}</span> {l.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <p className="disclaimer">
          Application indépendante, non officielle. Contenus reformulés d’après le Livret du citoyen (édition mai 2026) et la liste officielle des questions de connaissance.
        </p>
      </aside>
      <div>
        <header className="topbar mobile-only">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden>
              PC
            </span>
            <span>
              Prépa Civique
              <small>Examen civique · naturalisation</small>
            </span>
          </Link>
          <span className="spacer" />
          <Link to="/progression" className="icon-btn" aria-label="Ma progression">
            📈
          </Link>
          <Link to="/sources" className="icon-btn" aria-label="Sources et méthode">
            ℹ️
          </Link>
        </header>
        <main className="main" id="contenu">
          <Outlet />
        </main>
      </div>
      <nav className="tabbar" aria-label="Navigation rapide">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end}>
            <span aria-hidden>{t.icon}</span>
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
