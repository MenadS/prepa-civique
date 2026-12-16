import { useLayoutEffect, useRef, useState } from 'react';
import type { Schema } from '../data/institutions';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Point où le segment centre(a) → centre(b) sort du rectangle a (avec une marge). */
function exitPoint(a: Box, b: Box, pad: number): [number, number] {
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  const dx = b.x + b.w / 2 - cx;
  const dy = b.y + b.h / 2 - cy;
  const hw = a.w / 2 + pad;
  const hh = a.h / 2 + pad;
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  if (!Number.isFinite(t)) return [cx, cy];
  return [cx + dx * t, cy + dy * t];
}

/** Schéma interactif : nœuds HTML positionnés + flèches SVG calculées sur les tailles réelles. */
export function SchemaView({ schema, active, onSelect }: { schema: Schema; active: string | null; onSelect: (id: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const next: Record<string, Box> = {};
      for (const n of schema.nodes) {
        const node = nodeRefs.current[n.id];
        if (!node) continue;
        const b = node.getBoundingClientRect();
        next[n.id] = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height };
      }
      setBoxes(next);
      setSize({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [schema]);

  const markerId = `arrow-${schema.id}`;
  return (
    <div className="schema-scroll">
      <div className="schema" ref={wrap} style={{ paddingBottom: `${schema.height}%` }}>
        <svg className="edges" viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden>
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-2)" />
            </marker>
          </defs>
          {schema.edges.map((e) => {
            const a = boxes[e.from];
            const b = boxes[e.to];
            if (!a || !b || !a.w || !b.w) return null;
            const [x1, y1] = exitPoint(a, b, 3);
            const [x2, y2] = exitPoint(b, a, 5);
            const hot = active === e.from || active === e.to;
            return (
              <g key={e.from + e.to} opacity={active && !hot ? 0.35 : 1}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--ink-2)"
                  strokeWidth={hot ? 2.2 : 1.6}
                  strokeDasharray={e.dashed ? '6 5' : undefined}
                  markerEnd={`url(#${markerId})`}
                />
                {e.label && (
                  <text x={x1 + (x2 - x1) * 0.6} y={y1 + (y2 - y1) * 0.6 + 4} textAnchor="middle" className="edge-label">
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {schema.nodes.map((n) => (
          <button
            key={n.id}
            ref={(el) => {
              nodeRefs.current[n.id] = el;
            }}
            className={`schema-node tone-${n.tone} ${active === n.id ? 'active' : ''}`}
            style={{ left: `${n.x}%`, top: `${(n.y / schema.height) * 100}%`, width: `${n.w}%` }}
            onClick={() => onSelect(n.id)}
            aria-pressed={active === n.id}
          >
            <strong>{n.label}</strong>
            {n.sub && <span>{n.sub}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
