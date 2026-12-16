import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FranceMap, WorldMap, citiesForView, type MapSel, type MapView } from '../components/FranceMap';
import { PageHead, PageRef } from '../components/ui';
import geo from '../data/geo/departements.json';
import { CITIES, KEY_FIGURES, MOUNTAINS, REGIONS, REGION_BY_ID, RIVERS, SEAS, TERRITORIES } from '../data/geography';
import { hash, rng, shuffle } from '../lib/random';

type Tab = MapView | 'outre-mer' | 'exercices';

const TABS: { id: Tab; label: string }[] = [
  { id: 'regions', label: '13 régions' },
  { id: 'relief', label: 'Relief, fleuves, mers' },
  { id: 'villes', label: 'Grandes villes' },
  { id: 'patrimoine', label: 'Patrimoine' },
  { id: 'outre-mer', label: 'Outre-mer' },
  { id: 'exercices', label: '🎯 Exercices' },
];

const CITY_TYPE: Record<string, string> = {
  capitale: 'Capitale',
  'chef-lieu': 'Chef-lieu de région',
  ville: 'Grande ville',
  port: 'Grand port maritime',
  site: 'Lieu du patrimoine ou de l’histoire',
};

const deptCount = (regionId: string) => geo.departements.filter((d) => d.region === regionId).length;

function Info({ sel, territory }: { sel: MapSel; territory: string | null }) {
  if (territory) {
    const t = TERRITORIES.find((x) => x.id === territory)!;
    return (
      <section className="card info-panel fade-in" key={t.id}>
        <div className="eyebrow">{t.statut === 'drom' ? 'Département et région d’outre-mer' : 'Collectivité ou territoire d’outre-mer'}</div>
        <h2>{t.nom}</h2>
        <p className="small muted">📍 {t.ocean}</p>
        <ul>
          {t.infos.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
        <PageRef pages={t.p} />
      </section>
    );
  }
  if (!sel) {
    return (
      <section className="card">
        <h2>Touchez la carte</h2>
        <p className="muted">Sélectionnez une région, une ville, un fleuve ou un massif pour afficher les informations essentielles à connaître.</p>
      </section>
    );
  }
  let title = '';
  let eyebrow = '';
  let lines: string[] = [];
  let pages: number[] = [];
  if (sel.kind === 'region') {
    const r = REGION_BY_ID[sel.id];
    eyebrow = `Région · chef-lieu : ${r.chefLieu}`;
    title = r.nom;
    lines = [`${deptCount(r.id)} départements.`, ...r.infos];
    pages = r.p;
  } else if (sel.kind === 'city') {
    const c = CITIES.find((x) => x.id === sel.id)!;
    eyebrow = CITY_TYPE[c.type];
    title = c.nom;
    lines = [c.info];
    pages = c.p;
  } else if (sel.kind === 'river') {
    const r = RIVERS.find((x) => x.id === sel.id)!;
    eyebrow = 'Fleuve';
    title = r.nom;
    lines = [r.info];
    pages = r.p;
  } else if (sel.kind === 'mountain') {
    const m = MOUNTAINS.find((x) => x.id === sel.id)!;
    eyebrow = 'Massif montagneux';
    title = m.nom;
    lines = [m.info];
    pages = m.p;
  } else {
    const s = SEAS.find((x) => x.id === sel.id)!;
    eyebrow = 'Mer ou océan';
    title = s.nom;
    lines = [s.info];
    pages = [49];
  }
  return (
    <section className="card info-panel fade-in" key={sel.kind + sel.id}>
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      <ul>
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <PageRef pages={pages} />
    </section>
  );
}

/* ——— Exercices ——— */
type Ex = 'region' | 'ville' | 'fleuve' | 'outremer';
const ROUNDS = 8;

function MapQuiz({ kind }: { kind: Ex }) {
  const [seed, setSeed] = useState(() => Date.now());
  const targets = useMemo(() => {
    const random = rng(hash(kind + seed));
    if (kind === 'region')
      return shuffle(
        REGIONS.map((r) => r.id),
        random,
      ).slice(0, ROUNDS);
    if (kind === 'ville')
      return shuffle(
        citiesForView('villes').map((c) => c.id),
        random,
      ).slice(0, ROUNDS);
    if (kind === 'fleuve')
      return shuffle(
        RIVERS.map((r) => r.id),
        random,
      );
    return shuffle(
      TERRITORIES.map((t) => t.id),
      random,
    ).slice(0, ROUNDS);
  }, [kind, seed]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const target = targets[round];
  const done = round >= targets.length;

  function answer(id: string) {
    if (picked || done) return;
    setPicked(id);
    if (id === target) setScore((s) => s + 1);
  }
  function nextRound() {
    setPicked(null);
    setRound((r) => r + 1);
  }
  function restart() {
    setSeed(Date.now());
    setRound(0);
    setPicked(null);
    setScore(0);
  }

  const good = 'var(--good)';
  const bad = 'var(--bad)';
  const name =
    kind === 'region'
      ? REGION_BY_ID[target]?.nom
      : kind === 'ville'
        ? CITIES.find((c) => c.id === target)?.nom
        : kind === 'fleuve'
          ? RIVERS.find((r) => r.id === target)?.nom
          : TERRITORIES.find((t) => t.id === target)?.nom;

  const riverChoices = useMemo(
    () =>
      kind === 'fleuve' && target
        ? shuffle(
            RIVERS.map((r) => r.id),
            rng(hash(target + seed)),
          ).slice(0, 4)
        : [],
    [kind, target, seed],
  );
  const fixedRiverChoices = riverChoices.includes(target) ? riverChoices : [...riverChoices.slice(0, 3), target];

  if (done) {
    return (
      <div className="card pop stack" role="status">
        <h3>Exercice terminé</h3>
        <div className="hero-figure">
          {score}/{targets.length}
        </div>
        <div className="row">
          <button className="btn primary" onClick={restart}>
            Recommencer
          </button>
        </div>
      </div>
    );
  }

  const feedback = picked && (
    <div className={`callout ${picked === target ? 'good' : 'bad'} fade-in`} role="status">
      {picked === target ? 'Bonne réponse !' : `Raté : la bonne réponse est indiquée en vert (${name}).`}{' '}
      <button className="btn small primary" style={{ marginLeft: 8 }} onClick={nextRound}>
        {round + 1 < targets.length ? 'Suivant →' : 'Voir mon score'}
      </button>
    </div>
  );

  return (
    <div className="stack">
      <div className="row between">
        <strong>
          {kind === 'fleuve'
            ? 'Quel est ce fleuve, tracé en bleu ?'
            : kind === 'region'
              ? `Touchez la région : ${name}`
              : kind === 'ville'
                ? `Touchez la ville : ${name}`
                : `Touchez le territoire : ${name}`}
        </strong>
        <span className="small muted">
          {round + 1}/{targets.length} · score {score}
        </span>
      </div>
      {feedback}
      {kind === 'region' && (
        <FranceMap
          view="regions"
          quiz
          regionFill={Object.fromEntries([
            ...REGIONS.map((r) => [r.id, 'var(--surface-3)']),
            ...(picked
              ? [
                  [picked, picked === target ? good : bad],
                  [target, good],
                ]
              : []),
          ])}
          onSelect={(s) => s?.kind === 'region' && answer(s.id)}
        />
      )}
      {kind === 'ville' && (
        <FranceMap
          view="villes"
          quiz
          cityFill={picked ? { [picked]: picked === target ? good : bad, [target]: good } : undefined}
          onSelect={(s) => s?.kind === 'city' && answer(s.id)}
        />
      )}
      {kind === 'fleuve' && (
        <>
          <div className="choices">
            {fixedRiverChoices.map((id) => {
              const r = RIVERS.find((x) => x.id === id)!;
              const cls = picked ? (id === target ? 'correct' : id === picked ? 'wrong' : '') : '';
              return (
                <button key={id} className={`choice ${cls}`} disabled={!!picked} onClick={() => answer(id)}>
                  {r.nom}
                </button>
              );
            })}
          </div>
          <FranceMap view="villes" quiz cities={[]} riverHighlight={target} />
        </>
      )}
      {kind === 'outremer' && (
        <WorldMap quiz selected={picked} fill={picked ? { [picked]: picked === target ? good : bad, [target]: good } : undefined} onSelect={(id) => answer(id)} />
      )}
    </div>
  );
}

export function MapsPage() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('vue') as Tab | null) ?? 'regions';
  const [sel, setSel] = useState<MapSel>(null);
  const [territory, setTerritory] = useState<string | null>(null);
  const [ex, setEx] = useState<Ex>('region');

  function setTab(t: Tab) {
    setParams({ vue: t }, { replace: true });
    setSel(null);
    setTerritory(null);
  }

  return (
    <div className="stack">
      <PageHead eyebrow="Géographie" title="Cartes interactives">
        <p>Régions, relief, fleuves, grandes villes, patrimoine et territoires d’outre-mer. Touchez un élément pour afficher ce qu’il faut savoir, puis testez-vous.</p>
      </PageHead>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" className="chip" aria-selected={tab === t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'exercices' ? (
        <section className="card stack">
          <div className="segmented" role="group" aria-label="Type d’exercice">
            {(
              [
                ['region', 'Trouver la région'],
                ['ville', 'Placer la ville'],
                ['fleuve', 'Nommer le fleuve'],
                ['outremer', 'Situer l’outre-mer'],
              ] as [Ex, string][]
            ).map(([id, l]) => (
              <button key={id} aria-pressed={ex === id} onClick={() => setEx(id)}>
                {l}
              </button>
            ))}
          </div>
          <MapQuiz key={ex} kind={ex} />
        </section>
      ) : (
        <div className="split">
          <section className="card">
            {tab === 'outre-mer' ? (
              <>
                <WorldMap selected={territory} onSelect={setTerritory} />
                <div className="legend">
                  <span>
                    <i style={{ background: 'var(--primary)', borderRadius: '50%' }} /> Département et région d’outre-mer (5)
                  </span>
                  <span>
                    <i style={{ background: '#0f7c8c', borderRadius: '50%' }} /> Autre territoire (7)
                  </span>
                </div>
              </>
            ) : (
              <FranceMap view={tab} selected={sel} onSelect={(s) => setSel(s && sel && s.kind === sel.kind && s.id === sel.id ? null : s)} />
            )}
            {tab === 'villes' && (
              <div className="legend">
                <span>
                  <i style={{ background: 'var(--accent)', borderRadius: '50%' }} /> Capitale
                </span>
                <span>
                  <i style={{ background: 'var(--primary)', borderRadius: '50%' }} /> Chef-lieu de région
                </span>
                <span>
                  <i style={{ background: '#0f7c8c', borderRadius: '50%' }} /> Grand port
                </span>
                <span>
                  <i style={{ background: 'var(--ink-2)', borderRadius: '50%' }} /> Autre grande ville
                </span>
              </div>
            )}
            <p className="tiny muted" style={{ marginTop: '0.6rem' }}>
              {tab === 'outre-mer'
                ? 'Fond de carte : Natural Earth (domaine public). Positions des territoires approximatives à l’échelle du monde.'
                : 'Fond de carte : départements de France (Victor Cazanave, CC BY 4.0). Tracés des fleuves simplifiés.'}
            </p>
          </section>
          <div className="stack sticky">
            <Info sel={sel} territory={territory} />
            {tab === 'outre-mer' && (
              <section className="card">
                <h2>Les 12 territoires</h2>
                <div className="pill-list">
                  {TERRITORIES.map((t) => (
                    <button key={t.id} className="chip" aria-pressed={territory === t.id} onClick={() => setTerritory(t.id)}>
                      {t.statut === 'drom' ? '★ ' : ''}
                      {t.nom}
                    </button>
                  ))}
                </div>
                <p className="tiny muted" style={{ marginTop: '0.5rem' }}>
                  ★ = département et région d’outre-mer (Guadeloupe, Martinique, Guyane, La Réunion, Mayotte).
                </p>
              </section>
            )}
            {tab === 'regions' && (
              <section className="card">
                <h2>Les 13 régions métropolitaines</h2>
                <div className="pill-list">
                  {REGIONS.map((r) => (
                    <button key={r.id} className="chip" aria-pressed={sel?.kind === 'region' && sel.id === r.id} onClick={() => setSel({ kind: 'region', id: r.id })}>
                      {r.nom}
                    </button>
                  ))}
                </div>
              </section>
            )}
            {tab === 'relief' && (
              <section className="card">
                <h2>Fleuves et massifs</h2>
                <div className="pill-list">
                  {RIVERS.map((r) => (
                    <button key={r.id} className="chip" aria-pressed={sel?.kind === 'river' && sel.id === r.id} onClick={() => setSel({ kind: 'river', id: r.id })}>
                      〰 {r.nom}
                    </button>
                  ))}
                  {MOUNTAINS.map((m) => (
                    <button key={m.id} className="chip" aria-pressed={sel?.kind === 'mountain' && sel.id === m.id} onClick={() => setSel({ kind: 'mountain', id: m.id })}>
                      ⛰ {m.nom}
                    </button>
                  ))}
                </div>
              </section>
            )}
            <section className="card">
              <h2>Chiffres clés</h2>
              <div className="grid tiles" style={{ gap: '0.7rem', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                {KEY_FIGURES.map((k) => (
                  <div className="stat" key={k.label}>
                    <span className="label">{k.label}</span>
                    <span className="value" style={{ fontSize: '1.1rem' }}>
                      {k.value}
                    </span>
                    <span className="delta">Livret p. {k.p}</span>
                  </div>
                ))}
              </div>
              <div className="row small" style={{ marginTop: '0.8rem' }}>
                <Link to="/fiche/hgc-geo">Fiche géographie</Link>·<Link to="/fiche/sip-territoires">Fiche organisation territoriale</Link>·
                <Link to="/institutions?schema=territoires">Schéma des territoires</Link>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
