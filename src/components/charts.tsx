import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

/**
 * Graphiques de progression.
 * Règles appliquées : une seule teinte pour les ratios (pas de couleur de thème comme canal d’identité),
 * rampe ordinale validée pour les niveaux de maîtrise, ligne de référence pointillée pour le seuil,
 * info-bulle au survol et au focus, et une vue tableau pour chaque graphique.
 */

interface Tip {
  x: number;
  y: number;
  content: ReactNode;
}

function Tooltip({ tip }: { tip: Tip | null }) {
  if (!tip) return null;
  return (
    <div className="viz-tooltip" style={{ left: tip.x, top: tip.y, transform: 'translate(-50%, calc(-100% - 10px))' }} role="tooltip">
      {tip.content}
    </div>
  );
}

function TableView({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="table-view">
      <summary>Voir les données en tableau</summary>
      <table className="data">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} className={i ? 'num' : undefined}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={j ? 'num' : undefined}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/* ——— Liste de jauges (un ratio par ligne) ——— */
export interface MeterRow {
  label: string;
  value: number | null; // 0..1, null = pas encore de données
  detail: string;
  to?: string;
}

export function MeterList({ rows, mark, markLabel, caption }: { rows: MeterRow[]; mark?: number; markLabel?: string; caption: string }) {
  return (
    <div>
      <div className="meter-list">
        {rows.map((r) => (
          <div className="meter-row" key={r.label}>
            <span className="small" style={{ fontWeight: 600 }}>
              {r.to ? <Link to={r.to}>{r.label}</Link> : r.label}
            </span>
            <div className="meter" title={`${r.label} : ${r.detail}`}>
              <div style={{ width: `${(r.value ?? 0) * 100}%` }} />
              {mark !== undefined && <span className="mark" style={{ left: `calc(${mark * 100}% - 1px)` }} aria-hidden />}
            </div>
            <span className="meter-value">{r.value === null ? '—' : `${Math.round(r.value * 100)} %`}</span>
          </div>
        ))}
      </div>
      {mark !== undefined && markLabel && (
        <div className="legend">
          <span>
            <i style={{ width: 2, height: 12, borderRadius: 0, background: 'var(--ink-2)' }} /> {markLabel}
          </span>
        </div>
      )}
      <TableView caption={caption} head={['', 'Taux', 'Détail']} rows={rows.map((r) => [r.label, r.value === null ? '—' : `${Math.round(r.value * 100)} %`, r.detail])} />
    </div>
  );
}

/* ——— Barre segmentée (répartition d’un tout) ——— */
export interface Segment {
  label: string;
  value: number;
  color: string;
  ink?: string; // couleur du texte posé sur le segment (jeton adapté au mode clair/sombre)
}

export function SegBar({ segments, caption, unit = '' }: { segments: Segment[]; caption: string; unit?: string }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  function show(e: { currentTarget: HTMLElement }, s: Segment) {
    const box = wrap.current!.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    setTip({
      x: r.left - box.left + r.width / 2,
      y: r.top - box.top,
      content: (
        <>
          <strong>
            {s.value}
            {unit}
          </strong>
          {s.label} · {Math.round((s.value / total) * 100)} %
        </>
      ),
    });
  }
  return (
    <div>
      <div className="viz-wrap" ref={wrap}>
        <div className="segbar tall" role="img" aria-label={caption}>
          {segments
            .filter((s) => s.value > 0)
            .map((s) => (
              <div
                key={s.label}
                tabIndex={0}
                style={{ flexGrow: s.value, background: s.color, color: s.ink ?? 'var(--ink)' }}
                onMouseEnter={(e) => show(e, s)}
                onFocus={(e) => show(e, s)}
                onMouseLeave={() => setTip(null)}
                onBlur={() => setTip(null)}
              >
                {s.value / total >= 0.08 ? `${Math.round((s.value / total) * 100)} %` : ''}
              </div>
            ))}
        </div>
        <Tooltip tip={tip} />
      </div>
      <div className="legend">
        {segments.map((s) => (
          <span key={s.label}>
            <i style={{ background: s.color }} />
            {s.label} ({s.value})
          </span>
        ))}
      </div>
      <TableView caption={caption} head={['', 'Nombre', 'Part']} rows={segments.map((s) => [s.label, s.value, `${Math.round((s.value / total) * 100)} %`])} />
    </div>
  );
}

/* ——— Courbe des scores aux examens blancs ——— */
export interface ScorePoint {
  label: string;
  date: number;
  score: number;
  to?: string;
}

export function ScoreLine({ points, max = 40, threshold = 32 }: { points: ScorePoint[]; max?: number; threshold?: number }) {
  const W = 900;
  const H = 260;
  const m = { l: 34, r: 16, t: 14, b: 28 };
  const iw = W - m.l - m.r;
  const ih = H - m.t - m.b;
  const n = points.length;
  const x = (i: number) => m.l + (n <= 1 ? iw / 2 : (i * iw) / (n - 1));
  const y = (v: number) => m.t + ih - (v / max) * ih;
  const [hover, setHover] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  function onMove(e: React.PointerEvent) {
    const r = svg.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    setHover(best);
  }

  const tip: Tip | null = (() => {
    if (hover === null || !svg.current || !wrap.current) return null;
    const r = svg.current.getBoundingClientRect();
    const box = wrap.current.getBoundingClientRect();
    const p = points[hover];
    return {
      x: r.left - box.left + (x(hover) / W) * r.width,
      y: r.top - box.top + (y(p.score) / H) * r.height,
      content: (
        <>
          <strong>
            {p.score}/{max}
          </strong>
          {p.label} · {new Date(p.date).toLocaleDateString('fr-FR')}
          <br />
          {p.score >= threshold ? 'Réussi' : `Il manquait ${threshold - p.score} point(s)`}
        </>
      ),
    };
  })();

  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.score).toFixed(1)}`).join(' ');
  return (
    <div>
      <div className="viz-wrap" ref={wrap}>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="chart"
          role="img"
          aria-label={`Scores aux examens blancs, seuil de réussite ${threshold} sur ${max}`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 10, 20, 30, 40].map((v) => (
            <g key={v}>
              <line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} stroke="var(--viz-grid)" strokeWidth="1" />
              <text x={m.l - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--viz-ink-2)">
                {v}
              </text>
            </g>
          ))}
          <line x1={m.l} x2={W - m.r} y1={y(threshold)} y2={y(threshold)} stroke="var(--viz-ink-2)" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x={W - m.r} y={y(threshold) - 6} textAnchor="end" fontSize="11" fill="var(--viz-ink-2)">
            Seuil de réussite : {threshold}/{max}
          </text>
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke="var(--viz-axis)" strokeWidth="1" />}
          {n > 1 && <path d={path} fill="none" stroke="var(--viz-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.score)}
              r={hover === i ? 6 : 4.5}
              fill="var(--viz-1)"
              stroke="var(--surface)"
              strokeWidth="2"
              tabIndex={0}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              aria-label={`${p.label} : ${p.score} sur ${max}`}
            />
          ))}
          {points.map((_, i) =>
            n <= 12 || i % Math.ceil(n / 12) === 0 ? (
              <text key={'x' + i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--viz-ink-2)">
                {i + 1}
              </text>
            ) : null,
          )}
        </svg>
        <Tooltip tip={tip} />
      </div>
      <div className="tiny muted">Axe horizontal : examens dans l’ordre où vous les avez passés.</div>
      <TableView
        caption="Scores aux examens blancs"
        head={['Examen', 'Date', 'Score']}
        rows={points.map((p) => [p.label, new Date(p.date).toLocaleDateString('fr-FR'), `${p.score}/${max}`])}
      />
    </div>
  );
}

/* ——— Calendrier d’activité ——— */
const BUCKETS = [
  { min: 0, label: 'Aucune activité' },
  { min: 1, label: '1 à 9' },
  { min: 10, label: '10 à 24' },
  { min: 25, label: '25 à 49' },
  { min: 50, label: '50 et plus' },
];

function bucket(v: number): number {
  let b = 0;
  BUCKETS.forEach((k, i) => {
    if (v >= k.min) b = i;
  });
  return b;
}

export function Heatmap({ days, weeks = 18, now = Date.now() }: { days: Record<string, { q: number; f: number }>; weeks?: number; now?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const end = new Date(now);
  end.setHours(12, 0, 0, 0);
  const dow = (end.getDay() + 6) % 7; // lundi = 0
  const start = new Date(end.getTime() - (weeks * 7 - 7 + dow) * 86400000);
  const cells: { key: string; date: Date; v: number; future: boolean }[] = [];
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const log = days[key];
    cells.push({ key, date: d, v: log ? log.q + log.f : 0, future: d.getTime() > end.getTime() });
  }
  function show(e: { currentTarget: HTMLElement }, c: (typeof cells)[number]) {
    const box = wrap.current!.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    setTip({
      x: r.left - box.left + r.width / 2,
      y: r.top - box.top,
      content: (
        <>
          <strong>{c.v} activité(s)</strong>
          {c.date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </>
      ),
    });
  }
  const active = cells.filter((c) => c.v > 0).reverse();
  return (
    <div>
      <div className="viz-wrap" ref={wrap}>
        <div className="heatmap" role="img" aria-label={`Activité des ${weeks} dernières semaines : ${active.length} jour(s) actif(s)`}>
          {cells.map((c) => (
            <div
              key={c.key}
              tabIndex={c.future ? -1 : 0}
              style={{ background: c.future ? 'transparent' : `var(--heat-${bucket(c.v)})` }}
              onMouseEnter={(e) => !c.future && show(e, c)}
              onFocus={(e) => show(e, c)}
              onMouseLeave={() => setTip(null)}
              onBlur={() => setTip(null)}
            />
          ))}
        </div>
        <Tooltip tip={tip} />
      </div>
      <div className="legend">
        <span>Questions + flashcards par jour :</span>
        {BUCKETS.map((b, i) => (
          <span key={b.label}>
            <i style={{ background: `var(--heat-${i})`, border: i ? 0 : '1px solid var(--line)' }} />
            {b.label}
          </span>
        ))}
      </div>
      <TableView caption="Jours d’activité" head={['Jour', 'Activités']} rows={active.slice(0, 30).map((c) => [c.date.toLocaleDateString('fr-FR'), c.v])} />
    </div>
  );
}
