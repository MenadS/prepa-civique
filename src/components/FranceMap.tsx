import geo from '../data/geo/departements.json';
import monde from '../data/geo/monde.json';
import { CITIES, MONT_BLANC, MOUNTAINS, NEIGHBOURS, REGIONS, REGION_BY_ID, RIVERS, SEAS, TERRITORIES, type City } from '../data/geography';
import { linePath, project } from '../lib/geo';

export type MapView = 'regions' | 'relief' | 'villes' | 'patrimoine';
export type MapSel = { kind: 'region' | 'city' | 'river' | 'mountain' | 'sea'; id: string } | null;

/** Décalage des étiquettes de villes pour éviter les chevauchements. */
const LABEL_SIDE: Record<string, 'left' | 'right' | 'above' | 'below'> = {
  'saint-nazaire': 'left',
  'le-havre': 'left',
  rouen: 'below',
  versailles: 'left',
  'mont-saint-michel': 'left',
  'plages-debarquement': 'above',
  cannes: 'below',
  nice: 'right',
  dunkerque: 'right',
  lille: 'below',
  ajaccio: 'left',
  lascaux: 'left',
};

function labelPos(id: string, x: number, y: number): { x: number; y: number; anchor: 'start' | 'end' | 'middle' } {
  switch (LABEL_SIDE[id]) {
    case 'left':
      return { x: x - 8, y: y + 4, anchor: 'end' };
    case 'above':
      return { x, y: y - 9, anchor: 'middle' };
    case 'below':
      return { x, y: y + 17, anchor: 'middle' };
    default:
      return { x: x + 8, y: y + 4, anchor: 'start' };
  }
}

const REGION_LINES: Record<string, string[]> = {
  PAC: ['Provence-Alpes-', 'Côte d’Azur'],
  BFC: ['Bourgogne-', 'Franche-Comté'],
  ARA: ['Auvergne-', 'Rhône-Alpes'],
  CVL: ['Centre-', 'Val de Loire'],
  NAQ: ['Nouvelle-', 'Aquitaine'],
  PDL: ['Pays de', 'la Loire'],
  HDF: ['Hauts-', 'de-France'],
};

const CITY_COLOR: Record<City['type'], string> = {
  capitale: 'var(--accent)',
  'chef-lieu': 'var(--primary)',
  ville: 'var(--ink-2)',
  port: '#0f7c8c',
  site: '#b5651d',
};

export interface FranceMapProps {
  view: MapView;
  selected?: MapSel;
  onSelect?: (sel: MapSel) => void;
  /** Masque les noms (mode exercice). */
  quiz?: boolean;
  /** Couleur imposée à certaines régions (retour d’exercice). */
  regionFill?: Record<string, string>;
  /** Villes affichées (par défaut selon la vue). */
  cities?: City[];
  cityFill?: Record<string, string>;
  riverHighlight?: string;
}

export function citiesForView(view: MapView): City[] {
  if (view === 'villes') return CITIES.filter((c) => c.type !== 'site');
  if (view === 'patrimoine') return CITIES.filter((c) => c.type === 'site');
  return [];
}

export function FranceMap({ view, selected = null, onSelect, quiz = false, regionFill, cities, cityFill, riverHighlight }: FranceMapProps) {
  const shownCities = cities ?? citiesForView(view);
  const regionMode = view === 'regions';
  const selRegion = selected?.kind === 'region' ? selected.id : null;
  const pick = (sel: MapSel) => onSelect?.(sel);

  return (
    <div className="map-wrap">
      <svg viewBox="0 0 613 585" role="group" aria-label="Carte de la France métropolitaine">
        <rect x="0" y="0" width="613" height="585" className="map-sea" />
        <g>
          {geo.departements.map((d) => {
            const region = REGION_BY_ID[d.region];
            const fill = regionFill?.[d.region] ?? (regionMode ? region?.color : undefined);
            return (
              <path
                key={d.code}
                d={d.d}
                className={`dept ${!fill ? 'neutral' : ''} ${selRegion && selRegion !== d.region ? 'dim' : ''}`}
                style={fill ? { fill } : undefined}
                onClick={() => pick({ kind: 'region', id: d.region })}
              >
                <title>{quiz ? 'Région à identifier' : `${d.nom} (${d.code}) — ${region?.nom}`}</title>
              </path>
            );
          })}
        </g>
        {!quiz &&
          view === 'relief' &&
          NEIGHBOURS.map((n) => {
            const [x, y] = project(n.coord[0], n.coord[1]);
            return (
              <text key={n.nom} x={x} y={y} textAnchor="middle" className="map-neighbour">
                {n.nom}
              </text>
            );
          })}
        {regionMode &&
          !quiz &&
          REGIONS.map((r) => {
            const [x, y] = project(r.label[0], r.label[1]);
            return (
              <text key={r.id} x={x} y={y} textAnchor="middle" className="map-label">
                {(REGION_LINES[r.id] ?? [r.nom]).map((line, i, all) => (
                  <tspan key={line} x={x} dy={i === 0 ? `${-(all.length - 1) * 0.55}em` : '1.1em'}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
          })}
        {view === 'relief' && (
          <g>
            {!quiz &&
              SEAS.map((s) => {
                const [x, y] = project(s.coord[0], s.coord[1]);
                return (
                  <text key={s.id} x={x} y={y} textAnchor="middle" className="map-sea-label" onClick={() => pick({ kind: 'sea', id: s.id })}>
                    {s.nom}
                  </text>
                );
              })}
            {MOUNTAINS.map((m) => {
              const [x, y] = project(m.coord[0], m.coord[1]);
              const on = selected?.kind === 'mountain' && selected.id === m.id;
              return (
                <g key={m.id} className="map-mountain" onClick={() => pick({ kind: 'mountain', id: m.id })} tabIndex={0} role="button" aria-label={m.nom}>
                  <path d={`M${x - 11},${y + 7} L${x - 3},${y - 7} L${x + 1},${y - 1} L${x + 5},${y - 9} L${x + 13},${y + 7} Z`} className={on ? 'on' : ''} />
                  {!quiz && (
                    <text x={x} y={y + 21} textAnchor="middle" className="map-label small">
                      {m.nom.replace(/^(Les|Le) /, '')}
                    </text>
                  )}
                </g>
              );
            })}
            {(() => {
              const [x, y] = project(MONT_BLANC[0], MONT_BLANC[1]);
              return (
                <g className="map-city" onClick={() => pick({ kind: 'mountain', id: 'alpes' })}>
                  <polygon points={`${x},${y - 6} ${x + 5},${y + 4} ${x - 5},${y + 4}`} fill="#fff" stroke="var(--ink)" strokeWidth="1.2" />
                  {!quiz && (
                    <text x={x} y={y + 17} textAnchor="middle" className="map-label small">
                      Mont-Blanc 4 810 m
                    </text>
                  )}
                </g>
              );
            })()}
          </g>
        )}
        {(view === 'relief' || riverHighlight) &&
          RIVERS.map((r) => {
            const d = linePath(r.points);
            const on = (selected?.kind === 'river' && selected.id === r.id) || riverHighlight === r.id;
            if (riverHighlight && riverHighlight !== r.id && view !== 'relief') return null;
            return (
              <g key={r.id} onClick={() => pick({ kind: 'river', id: r.id })}>
                <path d={d} className={`river ${on ? 'active' : ''}`} />
                <path d={d} className="river-hit">
                  <title>{quiz ? 'Fleuve' : r.nom}</title>
                </path>
              </g>
            );
          })}
        {view === 'relief' &&
          !quiz &&
          RIVERS.map((r) => {
            const mid = r.points[Math.floor(r.points.length * (r.id === 'rhin' ? 0.3 : 0.45))];
            const [x, y] = project(mid[0], mid[1]);
            return (
              <text
                key={r.id}
                x={x + (r.id === 'rhone' || r.id === 'rhin' ? -8 : 0)}
                y={y - 7}
                textAnchor={r.id === 'rhone' || r.id === 'rhin' ? 'end' : 'middle'}
                className="map-river-label"
              >
                {r.nom.replace(/^(La|Le) /, '')}
              </text>
            );
          })}
        {shownCities.map((c) => {
          const [x, y] = project(c.coord[0], c.coord[1]);
          const on = selected?.kind === 'city' && selected.id === c.id;
          const lp = labelPos(c.id, x, y);
          const fill = cityFill?.[c.id] ?? CITY_COLOR[c.type];
          return (
            <g key={c.id} className="map-city" onClick={() => pick({ kind: 'city', id: c.id })} tabIndex={0} role="button" aria-label={quiz ? 'Point à identifier' : c.nom}>
              <circle cx={x} cy={y} r="11" fill="transparent" stroke="none" />
              {c.type === 'site' ? (
                <rect x={x - 5} y={y - 5} width="10" height="10" transform={`rotate(45 ${x} ${y})`} fill={fill} className="mk" />
              ) : (
                <circle cx={x} cy={y} r={c.type === 'capitale' ? 7 : on ? 6.5 : 5} fill={fill} className="mk" />
              )}
              {on && <circle cx={x} cy={y} r="11" fill="none" stroke="var(--ink)" strokeWidth="1.5" />}
              {!quiz && (
                <text x={lp.x} y={lp.y} textAnchor={lp.anchor} className={c.type === 'capitale' ? 'strong' : ''}>
                  {c.nom}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ——— Carte du monde : les 12 territoires d’outre-mer ——— */

const T_LABELS: Record<string, { x: number; y: number; anchor?: 'start' | 'end' | 'middle' }> = {
  'saint-martin': { x: 356, y: 150 },
  'saint-barthelemy': { x: 356, y: 168 },
  guadeloupe: { x: 356, y: 186 },
  martinique: { x: 356, y: 204 },
  guyane: { x: 364, y: 234 },
  'saint-pierre-et-miquelon': { x: 350, y: 92, anchor: 'end' },
  mayotte: { x: 632, y: 258 },
  reunion: { x: 632, y: 300 },
  taaf: { x: 640, y: 378 },
  'nouvelle-caledonie': { x: 858, y: 318, anchor: 'end' },
  polynesie: { x: 138, y: 296 },
  'wallis-et-futuna': { x: 60, y: 256, anchor: 'middle' },
  metropole: { x: 497, y: 92 },
};

const POINTS = monde.points as unknown as Record<string, [number, number]>;

export function WorldMap({ selected, onSelect, quiz = false, fill }: { selected: string | null; onSelect: (id: string) => void; quiz?: boolean; fill?: Record<string, string> }) {
  return (
    <div className="map-wrap world">
      <svg viewBox="0 0 960 470" role="group" aria-label="Carte du monde : la France et ses territoires d’outre-mer">
        <path d={monde.sphere} className="world-sea" />
        <path d={monde.land} className="world-land" />
        {(() => {
          const [x, y] = POINTS.metropole;
          const l = T_LABELS.metropole;
          return (
            <g>
              <circle cx={x} cy={y} r="6" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
              <text x={l.x} y={l.y} className="world-label strong">
                France métropolitaine
              </text>
            </g>
          );
        })()}
        {TERRITORIES.map((t) => {
          const [x, y] = POINTS[t.id];
          const l = T_LABELS[t.id];
          const on = selected === t.id;
          const color = fill?.[t.id] ?? (t.statut === 'drom' ? 'var(--primary)' : '#0f7c8c');
          const anchor = l.anchor ?? 'start';
          const needsLeader = Math.hypot(l.x - x, l.y - y) > 14;
          return (
            <g key={t.id} className="world-pt" onClick={() => onSelect(t.id)} tabIndex={0} role="button" aria-label={quiz ? 'Territoire à identifier' : t.nom}>
              {!quiz && needsLeader && (
                <line x1={x} y1={y} x2={anchor === 'start' ? l.x - 3 : l.x} y2={anchor === 'start' ? l.y - 4 : l.y + 3} stroke="var(--ink-3)" strokeWidth="0.8" />
              )}
              <circle cx={x} cy={y} r="14" fill="transparent" />
              <circle cx={x} cy={y} r={on ? 7 : 5} fill={color} stroke="var(--surface)" strokeWidth="2" />
              {on && <circle cx={x} cy={y} r="11" fill="none" stroke="var(--ink)" strokeWidth="1.5" />}
              {!quiz && (
                <text x={l.x} y={l.y} textAnchor={anchor} className={`world-label ${on ? 'strong' : ''}`}>
                  {t.nom === 'Terres australes et antarctiques françaises' ? 'TAAF' : t.nom}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
