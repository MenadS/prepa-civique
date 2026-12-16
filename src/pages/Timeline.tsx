import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QuizRunner } from '../components/Quiz';
import { PageHead, PageRef } from '../components/ui';
import { EVENTS, EVENT_BY_ID, PERIODS, PERIOD_BY_ID } from '../data/timeline';

/** Échelle par morceaux : les périodes anciennes sont resserrées, les périodes denses en événements sont élargies. */
const BREAKS: [number, number][] = [
  [476, 0],
  [1492, 220],
  [1789, 470],
  [1795, 760],
  [1815, 900],
  [1940, 1650],
  [1946, 1950],
  [2026, 2950],
];
const PAD = 40;

function scale(year: number): number {
  for (let i = 1; i < BREAKS.length; i++) {
    const [y0, x0] = BREAKS[i - 1];
    const [y1, x1] = BREAKS[i];
    if (year <= y1) return PAD + x0 + ((Math.max(year, y0) - y0) / (y1 - y0)) * (x1 - x0);
  }
  return PAD + BREAKS[BREAKS.length - 1][1];
}

const WIDTH = scale(2026) + PAD;
const TICKS = [500, 1000, 1500, 1789, 1800, 1850, 1900, 1940, 1945, 1958, 2000, 2026];
const LANE_GAP = 52;
const LANES = 4;

/** Répartit les événements sur des « couloirs » pour éviter que les années se chevauchent. */
function layout() {
  const last: number[] = Array(LANES).fill(-Infinity);
  return EVENTS.slice()
    .sort((a, b) => a.year - b.year)
    .map((e) => {
      const x = scale(e.year);
      let lane = last.findIndex((l) => x - l >= LANE_GAP);
      if (lane < 0) lane = last.indexOf(Math.min(...last));
      last[lane] = x;
      return { e, x, lane };
    });
}

export function TimelinePage() {
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('evenement');
  const periodFilter = params.get('periode');
  const selected = selectedId ? EVENT_BY_ID[selectedId] : undefined;
  const placed = useMemo(layout, []);
  const scroller = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);

  function select(id: string | null, period?: string | null) {
    const next = new URLSearchParams(params);
    if (id) next.set('evenement', id);
    else next.delete('evenement');
    if (period !== undefined) {
      if (period) next.set('periode', period);
      else next.delete('periode');
    }
    setParams(next, { replace: true });
  }

  // Fait défiler la frise jusqu’à l’événement ou la période choisie.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const x = selected ? scale(selected.year) : periodFilter ? scale(PERIOD_BY_ID[periodFilter]?.start ?? 476) : null;
    if (x !== null) el.scrollTo({ left: Math.max(0, x - el.clientWidth / 2), behavior: 'smooth' });
  }, [selectedId, periodFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const period = selected ? PERIOD_BY_ID[selected.period] : periodFilter ? PERIOD_BY_ID[periodFilter] : undefined;
  const personnages = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const e of EVENTS) for (const p of e.personnages ?? []) map.set(p, [...(map.get(p) ?? []), e.id]);
    return [...map.entries()];
  }, []);

  return (
    <div className="stack">
      <PageHead eyebrow="Histoire" title="Frise chronologique interactive">
        <p>
          Les grandes périodes de l’histoire de France (d’après la frise du Livret, p. 38) et {EVENTS.length} dates essentielles. Cliquez sur une date pour afficher sa fiche et un
          mini-QCM ; cliquez sur une période pour la mettre en évidence.
        </p>
      </PageHead>

      <section className="card" style={{ padding: '0.8rem 0.4rem' }}>
        <div className="frise-scroll" ref={scroller} tabIndex={0} aria-label="Frise chronologique (défilement horizontal)">
          <div className="frise" style={{ width: WIDTH }}>
            {placed.map(({ e, x, lane }) => {
              const dotTop = 128 - lane * 30;
              const dim = periodFilter && e.period !== periodFilter;
              return (
                <button
                  key={e.id}
                  className={`ev ${selectedId === e.id ? 'active' : ''}`}
                  style={{ left: x, top: dotTop - 18, opacity: dim ? 0.3 : 1, zIndex: LANES - lane + (selectedId === e.id ? 10 : 0) }}
                  onClick={() => select(e.id)}
                  title={`${e.year} — ${e.title}`}
                  aria-label={`${e.year} : ${e.title}`}
                  aria-pressed={selectedId === e.id}
                >
                  <span className="yr">{e.year}</span>
                  <span className="dot" style={{ marginTop: 3 }} />
                  <span className="stem" style={{ height: 150 - dotTop - 14 }} />
                </button>
              );
            })}
            {PERIODS.map((p) => {
              const x0 = scale(p.start);
              const x1 = scale(p.end ?? 2026);
              return (
                <button
                  key={p.id}
                  className={`period ${periodFilter && periodFilter !== p.id ? 'dim' : ''}`}
                  style={{ left: x0, width: Math.max(8, x1 - x0), background: p.color }}
                  onClick={() => select(null, periodFilter === p.id ? null : p.id)}
                  title={`${p.label} (${p.start}–${p.end ?? 'aujourd’hui'})`}
                  aria-pressed={periodFilter === p.id}
                >
                  {p.label}
                </button>
              );
            })}
            <div className="frise-axis" />
            {TICKS.map((t) => (
              <span key={t} className="frise-tick" style={{ left: scale(t) }}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="tiny muted" style={{ padding: '0 0.6rem' }}>
          Faites défiler horizontalement. L’échelle est resserrée pour les périodes anciennes afin de laisser de la place aux nombreux événements depuis 1789.
        </div>
      </section>

      <div className="split">
        <div className="stack" ref={detail}>
          {selected ? (
            <section className="card info-panel fade-in" key={selected.id} style={{ borderLeftColor: PERIOD_BY_ID[selected.period].color }}>
              <div className="eyebrow">
                {selected.date} · {PERIOD_BY_ID[selected.period].label}
              </div>
              <h2>{selected.title}</h2>
              <div className="row" style={{ marginBottom: '0.6rem' }}>
                <PageRef pages={selected.p} />
                {selected.personnages?.map((p) => (
                  <span key={p} className="chip">
                    👤 {p}
                  </span>
                ))}
              </div>
              <h3 className="small muted">Contexte</h3>
              <p>{selected.context}</p>
              <h3 className="small muted">Pourquoi c’est important</h3>
              <p>{selected.importance}</p>
              <div className="callout">
                <strong>⭐ À retenir pour l’examen</strong>
                <ul style={{ margin: '0.3rem 0 0', paddingLeft: '1.1rem' }}>
                  {selected.retenir.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              {selected.related && selected.related.length > 0 && (
                <div style={{ marginTop: '0.8rem' }}>
                  <h3 className="small muted">Liens avec d’autres événements</h3>
                  <div className="pill-list">
                    {selected.related.map((r) =>
                      EVENT_BY_ID[r] ? (
                        <button key={r} className="chip" onClick={() => select(r)}>
                          {EVENT_BY_ID[r].year} — {EVENT_BY_ID[r].title}
                        </button>
                      ) : null,
                    )}
                  </div>
                </div>
              )}
              <div className="row" style={{ marginTop: '0.8rem' }}>
                {(() => {
                  const i = EVENTS.findIndex((e) => e.id === selected.id);
                  const sorted = EVENTS;
                  return (
                    <>
                      {i > 0 && (
                        <button className="btn small" onClick={() => select(sorted[i - 1].id)}>
                          ← {sorted[i - 1].year}
                        </button>
                      )}
                      {i + 1 < sorted.length && (
                        <button className="btn small" onClick={() => select(sorted[i + 1].id)}>
                          {sorted[i + 1].year} →
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            </section>
          ) : (
            <section className="card">
              <h2>Choisissez une date</h2>
              <p className="muted">Touchez un point sur la frise, ou une date dans la liste ci-dessous.</p>
            </section>
          )}
          {selected && selected.questions.length > 0 && (
            <section className="card">
              <h2>🎯 Mini-QCM</h2>
              <QuizRunner key={selected.id} ids={selected.questions} compact={selected.questions.length === 1} />
            </section>
          )}
        </div>

        <div className="stack sticky">
          {period && (
            <section className="card info-panel" style={{ borderLeftColor: period.color }}>
              <div className="eyebrow">
                Période · {period.start} – {period.end ?? 'aujourd’hui'}
              </div>
              <h2>{period.label}</h2>
              <p>{period.summary}</p>
              <PageRef pages={period.p} />
            </section>
          )}
          <section className="card">
            <h2>Toutes les dates</h2>
            <div className="stack" style={{ gap: '0.6rem', maxHeight: 520, overflow: 'auto' }}>
              {PERIODS.map((p) => {
                const evs = EVENTS.filter((e) => e.period === p.id);
                if (!evs.length) return null;
                return (
                  <div key={p.id}>
                    <div className="small" style={{ fontWeight: 700 }}>
                      <span className="theme-dot" style={{ background: p.color }} aria-hidden /> {p.label}
                    </div>
                    <div className="pill-list" style={{ marginTop: 4 }}>
                      {evs.map((e) => (
                        <button key={e.id} className="chip wrap" aria-pressed={selectedId === e.id} onClick={() => select(e.id)}>
                          <strong>{e.year}</strong>&nbsp;{e.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="card">
            <h2>Personnages</h2>
            <div className="pill-list">
              {personnages.map(([name, ids]) => (
                <button key={name} className="chip" onClick={() => select(ids[0])} title={ids.map((i) => EVENT_BY_ID[i].title).join(' · ')}>
                  👤 {name}
                </button>
              ))}
            </div>
            <p className="tiny muted" style={{ marginTop: '0.6rem' }}>
              Voir aussi la fiche <Link to="/fiche/hgc-personnages">Présidents de la Ve République et personnalités</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
