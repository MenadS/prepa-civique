import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QuizRunner } from '../components/Quiz';
import { SchemaView } from '../components/SchemaView';
import { HorsLivret, PageHead, PageRef } from '../components/ui';
import { CHAPTER_BY_ID } from '../data/chapters';
import { SCHEMAS, SCHEMA_BY_ID } from '../data/institutions';

export function InstitutionsPage() {
  const [params, setParams] = useSearchParams();
  const schema = SCHEMA_BY_ID[params.get('schema') ?? ''] ?? SCHEMAS[0];
  const [active, setActive] = useState<string | null>(null);
  const node = schema.nodes.find((n) => n.id === active);
  const chapter = CHAPTER_BY_ID[schema.chapter];

  return (
    <div className="stack">
      <PageHead eyebrow="Institutions" title="Schémas interactifs des institutions">
        <p>Qui vote les lois ? Qui élit qui ? Comment le territoire est-il organisé ? Touchez chaque élément du schéma pour obtenir une explication et vous tester.</p>
      </PageHead>

      <div className="tabs" role="tablist">
        {SCHEMAS.map((s) => (
          <button
            key={s.id}
            role="tab"
            className="chip"
            aria-selected={s.id === schema.id}
            aria-pressed={s.id === schema.id}
            onClick={() => {
              setParams({ schema: s.id }, { replace: true });
              setActive(null);
            }}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="split">
        <section className="card">
          <h2>{schema.title}</h2>
          <p className="muted small">{schema.intro}</p>
          <SchemaView schema={schema} active={active} onSelect={(id) => setActive(active === id ? null : id)} />
          <div className="legend">
            <span>
              <svg width="28" height="8" aria-hidden>
                <line x1="0" y1="4" x2="28" y2="4" stroke="var(--ink-2)" strokeWidth="1.6" />
              </svg>
              élection, nomination ou passage
            </span>
            <span>
              <svg width="28" height="8" aria-hidden>
                <line x1="0" y1="4" x2="28" y2="4" stroke="var(--ink-2)" strokeWidth="1.6" strokeDasharray="6 5" />
              </svg>
              contrôle, représentation ou élection indirecte
            </span>
          </div>
        </section>

        <div className="stack sticky">
          {node ? (
            <section className={`card info-panel fade-in tone-${node.tone}`} key={node.id} style={{ borderLeftColor: 'var(--nc)' }}>
              <div className="eyebrow">{schema.title}</div>
              <h2>{node.label}</h2>
              {node.sub && <p className="small muted">{node.sub}</p>}
              <ul>
                {node.explication.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <PageRef pages={node.p} />
              {node.hors && <HorsLivret text={node.hors} />}
            </section>
          ) : (
            <section className="card">
              <h2>Touchez un élément</h2>
              <p className="muted">Chaque case du schéma est cliquable : rôle, mode de désignation, durée du mandat, et questions d’entraînement.</p>
            </section>
          )}
          {node && node.questions.length > 0 && (
            <section className="card">
              <h2>🎯 Vérifier</h2>
              <QuizRunner key={node.id} ids={node.questions} />
            </section>
          )}
          {chapter && (
            <section className="card small">
              Pour approfondir : <Link to={`/fiche/${chapter.id}`}>fiche « {chapter.title} »</Link> · <Link to={`/entrainement?chapitre=${chapter.id}`}>QCM du chapitre</Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
