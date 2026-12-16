import type { ReactNode } from 'react';
import geo from '../data/geo/departements.json';
import { REGION_BY_ID, RIVERS } from '../data/geography';
import { linePath, project } from '../lib/geo';

/**
 * Illustrations pédagogiques (SVG dessinés pour l’application, sans logo officiel).
 * Chaque dessin reprend uniquement des informations présentes dans le Livret du citoyen.
 */

const BLEU = '#2b4bbf';
const ROUGE = '#d6333f';

function Frame({ label, children, caption }: { label: string; children: ReactNode; caption?: string }) {
  return (
    <figure className="il-fig">
      <svg className="il" viewBox="0 0 320 180" role="img" aria-label={label}>
        {children}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Flag({ x, y, w = 60, h = 40 }: { x: number; y: number; w?: number; h?: number }) {
  const b = w / 3;
  return (
    <g>
      <rect x={x} y={y} width={b} height={h} fill={BLEU} />
      <rect x={x + b} y={y} width={b} height={h} fill="#fff" />
      <rect x={x + 2 * b} y={y} width={b} height={h} fill={ROUGE} />
      <rect x={x} y={y} width={w} height={h} fill="none" className="il-stroke" />
    </g>
  );
}

function Person({ x, y, s = 1, c = 'var(--primary)' }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-34" r="9" fill={c} />
      <path d="M-14 0 C-14 -18 -9 -23 0 -23 C9 -23 14 -18 14 0 Z" fill={c} />
    </g>
  );
}

function Star({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} />;
}

function Badge({ x, y, title, sub }: { x: number; y: number; title: string; sub: string }) {
  return (
    <g>
      <text x={x} y={y} textAnchor="middle" className="il-t" fontSize="11" fontWeight="700">
        {title}
      </text>
      <text x={x} y={y + 13} textAnchor="middle" className="il-t2" fontSize="9">
        {sub}
      </text>
    </g>
  );
}

/** Mini-carte de la métropole (fond des départements, coloré par région). */
function MiniFrance({ rivers = true }: { rivers?: boolean }) {
  return (
    <g transform="translate(78 2) scale(0.3)">
      {geo.departements.map((d) => (
        <path key={d.code} d={d.d} fill={REGION_BY_ID[d.region]?.color ?? '#ddd'} stroke="#fff" strokeWidth="1" />
      ))}
      {rivers && RIVERS.map((r) => <path key={r.id} d={linePath(r.points)} fill="none" stroke="#3b8fd9" strokeWidth="4" strokeLinecap="round" />)}
    </g>
  );
}

const DRAWINGS: Record<string, { label: string; caption?: string; draw: () => ReactNode }> = {
  devise: {
    label: 'Façade de mairie portant la devise Liberté, Égalité, Fraternité',
    caption: 'La devise est inscrite sur les bâtiments publics',
    draw: () => (
      <>
        <rect x="40" y="70" width="240" height="96" rx="3" className="il-surf" />
        <polygon points="30,72 160,26 290,72" className="il-surf2" />
        <rect x="30" y="72" width="260" height="18" className="il-surf3" />
        <text x="160" y="85" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1.2" className="il-t">
          LIBERTÉ · ÉGALITÉ · FRATERNITÉ
        </text>
        {[64, 112, 160, 208, 256].map((x) => (
          <rect key={x} x={x - 6} y="94" width="12" height="62" rx="2" className="il-surf3" />
        ))}
        <rect x="146" y="124" width="28" height="42" rx="12" className="il-door" />
        <line x1="160" y1="26" x2="160" y2="6" className="il-stroke" strokeWidth="1.5" />
        <Flag x={161} y={6} w={27} h={16} />
        <text x="160" y="60" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          MAIRIE
        </text>
      </>
    ),
  },
  drapeau: {
    label: 'Le drapeau tricolore bleu, blanc, rouge',
    caption: 'Bleu, blanc, rouge — officiel depuis 1794',
    draw: () => (
      <>
        <line x1="90" y1="20" x2="90" y2="170" className="il-stroke" strokeWidth="4" strokeLinecap="round" />
        <path d="M92 26 C130 14 160 38 230 22 L230 112 C160 128 130 104 92 116 Z" fill={BLEU} />
        <path d="M137 21 C155 22 170 33 184 30 L184 120 C170 123 155 112 137 111 Z" fill="#fff" />
        <path d="M184 30 C200 28 214 26 230 22 L230 112 C214 116 200 118 184 120 Z" fill={ROUGE} />
        <path d="M92 26 C130 14 160 38 230 22 L230 112 C160 128 130 104 92 116 Z" fill="none" className="il-stroke" />
        <text x="160" y="150" textAnchor="middle" className="il-t" fontSize="13" fontWeight="700">
          Bleu · Blanc · Rouge
        </text>
      </>
    ),
  },
  marianne: {
    label: 'Marianne coiffée du bonnet phrygien',
    caption: 'Marianne porte le bonnet phrygien, symbole de la liberté',
    draw: () => (
      <>
        <circle cx="160" cy="92" r="78" className="il-surf" />
        <path
          d="M128 150 C126 130 132 118 140 110 C132 100 130 86 136 72 C142 58 160 52 176 56 C188 59 196 68 198 80 L204 92 L196 96 L198 104 L192 108 L194 116 C186 120 178 120 172 118 L172 132 C186 136 196 142 202 150 Z"
          className="il-face"
        />
        <path d="M130 74 C128 52 148 34 176 36 C200 38 214 52 210 66 C206 60 198 58 192 60 C190 70 186 72 180 66 C168 58 150 60 138 76 Z" fill={ROUGE} />
        <circle cx="146" cy="66" r="7" fill="#fff" stroke={ROUGE} strokeWidth="2" />
        <path d="M150 74 l-3 10 M156 78 l-2 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  marseillaise: {
    label: 'Partition de La Marseillaise',
    caption: 'La Marseillaise, hymne national — Rouget de Lisle, 1792',
    draw: () => (
      <>
        <rect x="24" y="30" width="272" height="96" rx="8" className="il-surf" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1="44" x2="276" y1={56 + i * 10} y2={56 + i * 10} className="il-stroke" strokeWidth="1" />
        ))}
        <text x="48" y="96" fontSize="56" className="il-t" fontFamily="serif">
          𝄞
        </text>
        {[
          [100, 86],
          [124, 86],
          [148, 76],
          [172, 76],
          [196, 66],
          [220, 76],
          [244, 61],
        ].map(([x, y]) => (
          <g key={x}>
            <ellipse cx={x} cy={y} rx="6" ry="4.5" transform={`rotate(-20 ${x} ${y})`} className="il-ink" />
            <line x1={x + 5.5} y1={y - 1} x2={x + 5.5} y2={y - 28} className="il-stroke-ink" strokeWidth="1.6" />
          </g>
        ))}
        <text x="160" y="150" textAnchor="middle" className="il-t" fontSize="11" fontStyle="italic">
          « Allons enfants de la Patrie… »
        </text>
      </>
    ),
  },
  bastille: {
    label: 'La forteresse de la Bastille',
    caption: '14 juillet 1789 : prise de la Bastille, début de la Révolution',
    draw: () => (
      <>
        <rect x="0" y="150" width="320" height="30" className="il-surf" />
        {[70, 120, 170, 220].map((x, i) => (
          <g key={x}>
            <rect x={x} y={i % 3 === 0 ? 40 : 52} width="34" height={i % 3 === 0 ? 112 : 100} className="il-stone" />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={x + k * 9} y={(i % 3 === 0 ? 40 : 52) - 8} width="6" height="8" className="il-stone" />
            ))}
          </g>
        ))}
        <rect x="100" y="78" width="140" height="74" className="il-stone" />
        <rect x="156" y="112" width="26" height="40" rx="13" className="il-door" />
        <line x1="137" y1="52" x2="137" y2="20" className="il-stroke" strokeWidth="1.5" />
        <Flag x={138} y={20} w={30} h={18} />
        <text x="160" y="172" textAnchor="middle" className="il-t" fontSize="12" fontWeight="700">
          14 juillet 1789
        </text>
      </>
    ),
  },
  symboles: {
    label: 'Les symboles de la République',
    caption: 'Les symboles de la République (Livret p. 8)',
    draw: () => (
      <>
        <Flag x={20} y={34} w={54} h={36} />
        <Badge x={47} y={92} title="Drapeau" sub="tricolore" />
        <path d="M112 70 C108 48 122 30 142 32 C158 34 166 46 162 56 C156 52 150 52 146 56 C140 50 128 52 120 66 Z" fill={ROUGE} />
        <circle cx="120" cy="60" r="5" fill="#fff" stroke={ROUGE} strokeWidth="2" />
        <Badge x={138} y={92} title="Marianne" sub="bonnet phrygien" />
        <text x="229" y="66" textAnchor="middle" fontSize="34" className="il-t" fontFamily="serif">
          ♫
        </text>
        <Badge x={229} y={92} title="La Marseillaise" sub="hymne national" />
        <rect x="16" y="118" width="288" height="44" rx="10" className="il-surf" />
        <text x="160" y="137" textAnchor="middle" className="il-t" fontSize="11" fontWeight="800" letterSpacing="1">
          LIBERTÉ · ÉGALITÉ · FRATERNITÉ
        </text>
        <text x="160" y="153" textAnchor="middle" className="il-t2" fontSize="10">
          Devise · Fête nationale le 14 juillet · Langue : le français
        </text>
      </>
    ),
  },
  constitution: {
    label: 'La Constitution du 4 octobre 1958 et les caractères de la République',
    caption: 'Article 1er : une République indivisible, laïque, démocratique et sociale',
    draw: () => (
      <>
        <polygon points="160,14 290,50 30,50" className="il-surf3" />
        <text x="160" y="44" textAnchor="middle" className="il-t" fontSize="11" fontWeight="800">
          CONSTITUTION DE 1958
        </text>
        {['Indivisible', 'Laïque', 'Démocratique', 'Sociale'].map((w, i) => (
          <g key={w}>
            <rect x={44 + i * 62} y="56" width="46" height="90" rx="3" className="il-surf" />
            <text x={67 + i * 62} y="104" textAnchor="middle" fontSize="10" fontWeight="700" className="il-t" transform={`rotate(-90 ${67 + i * 62} 101)`}>
              {w}
            </text>
          </g>
        ))}
        <rect x="24" y="148" width="272" height="16" rx="3" className="il-surf3" />
        <text x="160" y="160" textAnchor="middle" fontSize="9" className="il-t2">
          Le peuple souverain — référendum du 28 septembre 1958
        </text>
      </>
    ),
  },
  laicite: {
    label: 'La laïcité : séparation des Églises et de l’État',
    caption: 'Loi du 9 décembre 1905 : séparation des Églises et de l’État',
    draw: () => (
      <>
        <rect x="22" y="30" width="118" height="88" rx="12" className="il-surf" />
        <text x="81" y="60" textAnchor="middle" fontSize="13" fontWeight="800" className="il-t">
          L’État
        </text>
        <text x="81" y="78" textAnchor="middle" fontSize="10" className="il-t2">
          neutre
        </text>
        <text x="81" y="92" textAnchor="middle" fontSize="10" className="il-t2">
          aucune religion officielle
        </text>
        <rect x="180" y="30" width="118" height="88" rx="12" className="il-surf" />
        <text x="239" y="60" textAnchor="middle" fontSize="13" fontWeight="800" className="il-t">
          Les religions
        </text>
        <text x="239" y="78" textAnchor="middle" fontSize="10" className="il-t2">
          libres, s’organisent
        </text>
        <text x="239" y="92" textAnchor="middle" fontSize="10" className="il-t2">
          elles-mêmes
        </text>
        <line x1="160" y1="20" x2="160" y2="128" stroke="var(--accent)" strokeWidth="3" strokeDasharray="6 5" />
        <text x="160" y="150" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          Liberté de croire ou de ne pas croire
        </text>
        <text x="160" y="166" textAnchor="middle" fontSize="10" className="il-t2">
          Égalité de tous devant la loi, quelle que soit sa religion
        </text>
      </>
    ),
  },
  pouvoirs: {
    label: 'Les trois pouvoirs séparés',
    caption: 'La séparation des pouvoirs',
    draw: () => (
      <>
        {[
          { x: 18, t: 'Législatif', s: 'Parlement', d: 'vote les lois', c: '#1f4fa8' },
          { x: 118, t: 'Exécutif', s: 'Président, Gouvernement', d: 'applique les lois', c: '#6a4ce2' },
          { x: 218, t: 'Judiciaire', s: 'Juges', d: 'fait respecter les lois', c: '#9b3d8a' },
        ].map((p) => (
          <g key={p.t}>
            <rect x={p.x} y="34" width="84" height="110" rx="10" fill={p.c} opacity="0.14" />
            <rect x={p.x} y="34" width="84" height="26" rx="10" fill={p.c} />
            <text x={p.x + 42} y="51" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">
              {p.t}
            </text>
            <text x={p.x + 42} y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" className="il-t">
              {p.s.split(', ')[0]}
            </text>
            {p.s.includes(', ') && (
              <text x={p.x + 42} y="101" textAnchor="middle" fontSize="9.5" fontWeight="700" className="il-t">
                {p.s.split(', ')[1]}
              </text>
            )}
            <text x={p.x + 42} y="126" textAnchor="middle" fontSize="9" className="il-t2">
              {p.d}
            </text>
          </g>
        ))}
        <text x="160" y="20" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          Trois pouvoirs séparés et équilibrés
        </text>
        <text x="160" y="166" textAnchor="middle" fontSize="10" className="il-t2">
          Constitution de 1958 · justice indépendante
        </text>
      </>
    ),
  },
  vote: {
    label: 'Le vote : isoloir, enveloppe et urne transparente',
    caption: 'Le vote est personnel et secret',
    draw: () => (
      <>
        <rect x="26" y="34" width="84" height="120" rx="4" className="il-surf3" />
        <path d="M26 34 h84 v24 c-14 6 -28 -6 -42 0 c-14 6 -28 -6 -42 0 z" fill={BLEU} opacity="0.8" />
        <text x="68" y="172" textAnchor="middle" fontSize="10" className="il-t2">
          1. Isoloir
        </text>
        <rect x="132" y="78" width="54" height="36" rx="3" className="il-surf" />
        <path d="M132 78 l27 20 l27 -20" fill="none" className="il-stroke" strokeWidth="1.5" />
        <text x="159" y="172" textAnchor="middle" fontSize="10" className="il-t2">
          2. Enveloppe
        </text>
        <rect x="212" y="58" width="84" height="96" rx="6" fill="#bfe0f5" opacity="0.45" className="il-stroke" />
        <rect x="236" y="54" width="36" height="6" rx="2" className="il-ink" />
        <rect x="226" y="120" width="40" height="26" rx="2" className="il-surf" transform="rotate(-10 246 133)" />
        <text x="254" y="172" textAnchor="middle" fontSize="10" className="il-t2">
          3. Urne transparente
        </text>
        <text x="160" y="22" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          Vote personnel et secret
        </text>
      </>
    ),
  },
  territoires: {
    label: 'Les niveaux de l’organisation territoriale',
    caption: 'Régions, départements, communes (chiffres du Livret)',
    draw: () => (
      <>
        {[
          { w: 280, t: 'État', s: 'Président, Gouvernement, Parlement', c: '#b5651d' },
          { w: 230, t: '18 régions', s: 'conseil régional', c: '#0f7c8c' },
          { w: 180, t: '101 départements', s: 'conseil départemental · préfet', c: '#1f4fa8' },
          { w: 130, t: '34 875 communes', s: 'conseil municipal · maire', c: '#2e7d4f' },
        ].map((l, i) => (
          <g key={l.t}>
            <rect x={160 - l.w / 2} y={12 + i * 40} width={l.w} height="34" rx="8" fill={l.c} opacity="0.16" />
            <rect x={160 - l.w / 2} y={12 + i * 40} width="5" height="34" rx="2" fill={l.c} />
            <text x="160" y={27 + i * 40} textAnchor="middle" fontSize="11" fontWeight="800" className="il-t">
              {l.t}
            </text>
            <text x="160" y={40 + i * 40} textAnchor="middle" fontSize="9" className="il-t2">
              {l.s}
            </text>
          </g>
        ))}
      </>
    ),
  },
  carte: {
    label: 'Carte de la France métropolitaine par régions avec les grands fleuves',
    caption: 'La métropole : 13 régions, 5 grands fleuves',
    draw: () => (
      <>
        <MiniFrance />
        <text x="40" y="40" fontSize="9" className="il-t2" fontStyle="italic">
          Manche
        </text>
        <text x="20" y="110" fontSize="9" className="il-t2" fontStyle="italic">
          Atlantique
        </text>
        <text x="200" y="176" fontSize="9" className="il-t2" fontStyle="italic">
          Méditerranée
        </text>
      </>
    ),
  },
  europe: {
    label: 'Le drapeau européen : douze étoiles dorées en cercle sur fond bleu',
    caption: '27 États membres — 12 étoiles : unité et harmonie',
    draw: () => (
      <>
        <rect x="70" y="20" width="180" height="120" rx="4" fill="#1d3f9a" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <Star key={i} cx={160 + 42 * Math.sin(a)} cy={80 - 42 * Math.cos(a)} r={8} fill="#ffcc00" />;
        })}
        <text x="160" y="164" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          Union européenne · « Unie dans la diversité »
        </text>
      </>
    ),
  },
  ddhc: {
    label: 'La Déclaration des droits de l’homme et du citoyen de 1789',
    caption: 'Déclaration des droits de l’homme et du citoyen (1789)',
    draw: () => (
      <>
        <path d="M70 18 h180 c8 0 8 12 0 12 v124 c8 0 8 12 0 12 h-180 c-8 0 -8 -12 0 -12 v-124 c-8 0 -8 -12 0 -12 z" className="il-parch" />
        <text x="160" y="46" textAnchor="middle" fontSize="10.5" fontWeight="800" className="il-t">
          DÉCLARATION DES DROITS
        </text>
        <text x="160" y="60" textAnchor="middle" fontSize="10.5" fontWeight="800" className="il-t">
          DE L’HOMME ET DU CITOYEN
        </text>
        <text x="160" y="74" textAnchor="middle" fontSize="9" className="il-t2">
          1789
        </text>
        <text x="160" y="100" textAnchor="middle" fontSize="9.5" fontStyle="italic" className="il-t">
          Art. 1er — « Les hommes naissent
        </text>
        <text x="160" y="114" textAnchor="middle" fontSize="9.5" fontStyle="italic" className="il-t">
          et demeurent libres et égaux
        </text>
        <text x="160" y="128" textAnchor="middle" fontSize="9.5" fontStyle="italic" className="il-t">
          en droits. »
        </text>
      </>
    ),
  },
  dignite: {
    label: 'Des personnes différentes, égales en dignité',
    caption: 'Égale dignité de chaque personne, sans discrimination',
    draw: () => (
      <>
        <Person x={70} y={130} s={1.3} c="#2f4fa2" />
        <Person x={125} y={130} s={1.05} c="#b5651d" />
        <Person x={195} y={130} s={1.2} c="#9b3d8a" />
        <Person x={250} y={130} s={0.95} c="#2e7d4f" />
        <text x="160" y="102" textAnchor="middle" fontSize="28" fontWeight="800" fill="var(--accent)">
          =
        </text>
        <text x="160" y="160" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          Mêmes droits, même dignité
        </text>
      </>
    ),
  },
  justice: {
    label: 'La balance de la justice',
    caption: 'Une justice indépendante ; toute personne est présumée innocente',
    draw: () => (
      <>
        <line x1="160" y1="26" x2="160" y2="146" className="il-stroke-ink" strokeWidth="4" strokeLinecap="round" />
        <rect x="128" y="146" width="64" height="10" rx="4" className="il-ink" />
        <line x1="84" y1="44" x2="236" y2="44" className="il-stroke-ink" strokeWidth="4" strokeLinecap="round" />
        <circle cx="160" cy="26" r="7" className="il-ink" />
        {[84, 236].map((x) => (
          <g key={x}>
            <line x1={x} y1="44" x2={x - 24} y2="96" className="il-stroke" strokeWidth="1.5" />
            <line x1={x} y1="44" x2={x + 24} y2="96" className="il-stroke" strokeWidth="1.5" />
            <path d={`M${x - 30} 96 h60 c-4 16 -52 16 -60 0 z`} className="il-gold" />
          </g>
        ))}
        <text x="160" y="174" textAnchor="middle" fontSize="11" fontWeight="700" className="il-t">
          Droit à un procès équitable
        </text>
      </>
    ),
  },
  infractions: {
    label: 'Les trois catégories d’infractions par ordre de gravité',
    caption: 'Plus l’infraction est grave, plus la peine est lourde',
    draw: () => (
      <>
        {[
          { t: 'Contravention', s: 'tribunal de police', h: 40, c: '#c9a227' },
          { t: 'Délit', s: 'tribunal correctionnel', h: 80, c: '#e67e22' },
          { t: 'Crime', s: 'cour d’assises / criminelle', h: 120, c: '#c0392b' },
        ].map((l, i) => (
          <g key={l.t}>
            <rect x={22 + i * 98} y={150 - l.h} width="82" height={l.h} rx="4" fill={l.c} opacity="0.85" />
            <text x={63 + i * 98} y={142 - l.h} textAnchor="middle" fontSize="11" fontWeight="800" className="il-t">
              {l.t}
            </text>
            <text x={63 + i * 98} y="166" textAnchor="middle" fontSize="8.5" className="il-t2">
              {l.s}
            </text>
          </g>
        ))}
      </>
    ),
  },
  devoirs: {
    label: 'Les devoirs du citoyen',
    caption: 'Quelques devoirs essentiels (Livret p. 34-36)',
    draw: () => (
      <>
        <rect x="40" y="12" width="240" height="156" rx="10" className="il-surf" />
        {[
          'Respecter les lois et les valeurs',
          'Déclarer ses revenus, payer ses impôts',
          'Scolariser ses enfants (3 à 16 ans)',
          'Recensement et JDC (jeunes Français)',
          'Préserver l’environnement',
          'Porter secours à une personne en danger',
        ].map((t, i) => (
          <g key={t}>
            <rect x="56" y={24 + i * 23} width="14" height="14" rx="3" fill="var(--good)" />
            <path d={`M59 ${31 + i * 23} l3 3 l6 -6`} stroke="#fff" strokeWidth="2" fill="none" />
            <text x="78" y={35 + i * 23} fontSize="10" className="il-t">
              {t}
            </text>
          </g>
        ))}
      </>
    ),
  },
  histoire: {
    label: 'Repères de l’histoire de France',
    caption: 'Quelques repères (frise complète dans l’onglet Frise)',
    draw: () => (
      <>
        <line x1="20" y1="96" x2="300" y2="96" className="il-stroke-ink" strokeWidth="2" />
        {[
          { x: 40, y: '1789', t: 'Révolution' },
          { x: 98, y: '1848', t: 'Suffrage univ.' },
          { x: 156, y: '1905', t: 'Laïcité' },
          { x: 214, y: '1944', t: 'Vote des femmes' },
          { x: 272, y: '1958', t: 'Ve République' },
        ].map((e, i) => (
          <g key={e.y}>
            <circle cx={e.x} cy="96" r="7" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
            <text x={e.x} y={i % 2 ? 132 : 70} textAnchor="middle" fontSize="13" fontWeight="800" className="il-t">
              {e.y}
            </text>
            <text x={e.x} y={i % 2 ? 146 : 56} textAnchor="middle" fontSize="8.5" className="il-t2">
              {e.t}
            </text>
          </g>
        ))}
      </>
    ),
  },
  presidents: {
    label: 'Les huit présidents de la Ve République depuis 1959',
    caption: 'Les présidents de la Ve République (Livret p. 47)',
    draw: () => {
      const list: [string, number, number][] = [
        ['de Gaulle', 1959, 1969],
        ['Pompidou', 1969, 1974],
        ['Giscard d’Estaing', 1974, 1981],
        ['Mitterrand', 1981, 1995],
        ['Chirac', 1995, 2007],
        ['Sarkozy', 2007, 2012],
        ['Hollande', 2012, 2017],
        ['Macron', 2017, 2026],
      ];
      const x = (y: number) => 14 + ((y - 1959) / (2026 - 1959)) * 292;
      return (
        <>
          {list.map(([n, a, b], i) => (
            <g key={n}>
              <rect x={x(a) + 1} y={70} width={x(b) - x(a) - 2} height="22" rx="4" fill={i % 2 ? '#338ced' : '#1b64be'} />
              <text x={(x(a) + x(b)) / 2} y={i % 2 ? 112 : 60} textAnchor="middle" fontSize="8.5" fontWeight="700" className="il-t">
                {n}
              </text>
              <text x={x(a)} y="128" textAnchor="middle" fontSize="7.5" className="il-t2" opacity={i % 2 ? 0 : 1}>
                {a}
              </text>
            </g>
          ))}
          <text x="160" y="156" textAnchor="middle" fontSize="10" className="il-t2">
            Président élu pour 5 ans au suffrage universel direct
          </text>
        </>
      );
    },
  },
  patrimoine: {
    label: 'Monuments du patrimoine français',
    caption: 'Tour Eiffel, château de Versailles, Mont-Saint-Michel',
    draw: () => (
      <>
        <rect x="0" y="150" width="320" height="30" className="il-surf" />
        <path d="M60 150 L74 92 L80 40 L82 18 L84 40 L90 92 L104 150 L94 150 C90 132 74 132 70 150 Z" className="il-ink" />
        <rect x="71" y="90" width="22" height="4" className="il-ink" />
        <text x="82" y="172" textAnchor="middle" fontSize="9" className="il-t2">
          Tour Eiffel (1889)
        </text>
        <rect x="128" y="104" width="72" height="46" className="il-stone" />
        <polygon points="124,104 164,84 204,104" className="il-stone" />
        {[136, 152, 168, 184].map((x) => (
          <rect key={x} x={x} y="114" width="8" height="14" rx="3" className="il-door" />
        ))}
        <text x="164" y="172" textAnchor="middle" fontSize="9" className="il-t2">
          Versailles
        </text>
        <path d="M220 150 C232 120 246 110 252 100 L254 72 L258 46 L262 72 L264 100 C270 110 284 120 296 150 Z" className="il-stone" />
        <text x="258" y="172" textAnchor="middle" fontSize="9" className="il-t2">
          Mont-Saint-Michel
        </text>
      </>
    ),
  },
  fetes: {
    label: 'Calendrier des fêtes et jours fériés',
    caption: 'Fêtes et jours fériés cités dans le Livret',
    draw: () => (
      <>
        {[
          { d: '1er', m: 'mai', t: 'Fête du Travail' },
          { d: '8', m: 'mai', t: 'Fin de la guerre 39-45' },
          { d: '21', m: 'juin', t: 'Fête de la Musique' },
          { d: '14', m: 'juillet', t: 'Fête nationale' },
          { d: '11', m: 'novembre', t: 'Armistice 1918' },
        ].map((c, i) => (
          <g key={c.t}>
            <rect x={10 + i * 61} y="36" width="56" height="70" rx="8" className="il-surf" />
            <rect x={10 + i * 61} y="36" width="56" height="18" rx="8" fill={i === 3 ? ROUGE : '#1b64be'} />
            <text x={38 + i * 61} y="49" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
              {c.m}
            </text>
            <text x={38 + i * 61} y="88" textAnchor="middle" fontSize="22" fontWeight="800" className="il-t">
              {c.d}
            </text>
            <text x={38 + i * 61} y="126" textAnchor="middle" fontSize="7.5" className="il-t2">
              {c.t.split(' ').slice(0, 2).join(' ')}
            </text>
            <text x={38 + i * 61} y="136" textAnchor="middle" fontSize="7.5" className="il-t2">
              {c.t.split(' ').slice(2).join(' ')}
            </text>
          </g>
        ))}
      </>
    ),
  },
  quotidien: {
    label: 'La vie quotidienne : logement, déplacements, vivre ensemble',
    caption: 'Se loger, se déplacer, vivre ensemble',
    draw: () => (
      <>
        <polygon points="30,80 80,40 130,80" fill={ROUGE} opacity="0.85" />
        <rect x="40" y="80" width="80" height="70" className="il-surf3" />
        <rect x="70" y="112" width="20" height="38" className="il-door" />
        <text x="80" y="170" textAnchor="middle" fontSize="9" className="il-t2">
          Se loger
        </text>
        <rect x="150" y="104" width="70" height="28" rx="10" fill="#1b64be" />
        <circle cx="168" cy="134" r="8" className="il-ink" />
        <circle cx="204" cy="134" r="8" className="il-ink" />
        <rect x="160" y="92" width="46" height="16" rx="5" fill="#1b64be" />
        <text x="185" y="170" textAnchor="middle" fontSize="9" className="il-t2">
          Se déplacer
        </text>
        <path d="M262 150 L262 110 M248 120 C248 96 276 96 276 120 C276 128 248 128 248 120" fill="#2e7d4f" stroke="#2e7d4f" strokeWidth="4" />
        <text x="262" y="170" textAnchor="middle" fontSize="9" className="il-t2">
          Environnement
        </text>
      </>
    ),
  },
  sante: {
    label: 'La santé : Assurance maladie et carte Vitale',
    caption: 'Assurance maladie (Sécurité sociale, 1945) et carte Vitale',
    draw: () => (
      <>
        <rect x="40" y="40" width="150" height="96" rx="10" fill="#2e7d4f" opacity="0.9" />
        <rect x="56" y="64" width="30" height="24" rx="4" fill="#e8c766" />
        <text x="100" y="78" fontSize="11" fontWeight="800" fill="#fff">
          Carte Vitale
        </text>
        <rect x="56" y="104" width="110" height="6" rx="3" fill="#fff" opacity="0.6" />
        <rect x="56" y="116" width="80" height="6" rx="3" fill="#fff" opacity="0.6" />
        <rect x="226" y="50" width="22" height="70" rx="4" fill={ROUGE} />
        <rect x="202" y="74" width="70" height="22" rx="4" fill={ROUGE} />
        <text x="160" y="164" textAnchor="middle" fontSize="10" className="il-t2">
          Inscription obligatoire pour tous les résidents
        </text>
      </>
    ),
  },
  urgences: {
    label: 'Les numéros d’urgence 15, 17, 18 et 112',
    caption: 'Numéros d’urgence gratuits (Livret p. 69)',
    draw: () => (
      <>
        {[
          { n: '15', t: 'SAMU', c: '#c0392b' },
          { n: '17', t: 'Police secours', c: '#1b64be' },
          { n: '18', t: 'Pompiers', c: '#e67e22' },
          { n: '112', t: 'Urgence européen', c: '#2f4fa2' },
        ].map((u, i) => (
          <g key={u.n}>
            <rect x={14 + i * 76} y="36" width="64" height="76" rx="12" fill={u.c} />
            <text x={46 + i * 76} y="86" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff">
              {u.n}
            </text>
            <text x={46 + i * 76} y="132" textAnchor="middle" fontSize="9" fontWeight="700" className="il-t">
              {u.t}
            </text>
          </g>
        ))}
        <text x="160" y="160" textAnchor="middle" fontSize="9.5" className="il-t2">
          114 : urgence par SMS · 115 : hébergement · 119 : enfance · 3919 : violences
        </text>
      </>
    ),
  },
  travail: {
    label: 'Travailler en France : contrat, durée légale, SMIC',
    caption: 'Les règles du travail (Livret p. 70-72)',
    draw: () => (
      <>
        <rect x="30" y="24" width="110" height="136" rx="6" className="il-parch" />
        <text x="85" y="46" textAnchor="middle" fontSize="10" fontWeight="800" className="il-t">
          CONTRAT
        </text>
        {[60, 74, 88, 102, 116].map((y) => (
          <rect key={y} x="44" y={y} width={y % 28 ? 82 : 60} height="5" rx="2" className="il-surf3" />
        ))}
        <path d="M50 142 c10 -12 16 6 26 -6 s14 4 22 -4" fill="none" className="il-stroke-ink" strokeWidth="1.6" />
        {[
          { y: 44, t: '35 h', s: 'durée légale par semaine' },
          { y: 92, t: 'SMIC', s: 'salaire minimum garanti' },
          { y: 140, t: 'CDI · CDD', s: 'types de contrat' },
        ].map((b) => (
          <g key={b.t}>
            <text x="164" y={b.y} fontSize="15" fontWeight="800" className="il-t">
              {b.t}
            </text>
            <text x="164" y={b.y + 15} fontSize="9.5" className="il-t2">
              {b.s}
            </text>
          </g>
        ))}
      </>
    ),
  },
  ecole: {
    label: 'Le parcours scolaire, de la maternelle au lycée',
    caption: 'Instruction obligatoire de 3 à 16 ans',
    draw: () => (
      <>
        {[
          { t: 'Maternelle', s: 'dès 3 ans', c: '#84b9f3' },
          { t: 'Élémentaire', s: 'CP → CM2', c: '#338ced' },
          { t: 'Collège', s: '4 ans', c: '#1b64be' },
          { t: 'Lycée', s: 'seconde → terminale', c: '#0e3d7e' },
        ].map((s, i) => (
          <g key={s.t}>
            <rect x={14 + i * 74} y={120 - i * 22} width="70" height={34 + i * 22} rx="6" fill={s.c} />
            <text x={49 + i * 74} y={112 - i * 22} textAnchor="middle" fontSize="10" fontWeight="800" className="il-t">
              {s.t}
            </text>
            <text x={49 + i * 74} y="170" textAnchor="middle" fontSize="8.5" className="il-t2">
              {s.s}
            </text>
          </g>
        ))}
      </>
    ),
  },
};

export function hasIllustration(key?: string): boolean {
  return !!key && key in DRAWINGS;
}

export function Illustration({ name, caption = true }: { name?: string; caption?: boolean }) {
  if (!name) return null;
  const d = DRAWINGS[name];
  if (!d) return null;
  return (
    <Frame label={d.label} caption={caption ? d.caption : undefined}>
      {d.draw()}
    </Frame>
  );
}

/** Pour les tests : la liste des illustrations disponibles. */
export const ILLUSTRATION_KEYS = Object.keys(DRAWINGS);

/** Petite carte de situation : point sur la métropole. */
export function LocatorDot({ coord }: { coord: [number, number] }) {
  const [x, y] = project(coord[0], coord[1]);
  return (
    <svg className="il" viewBox="0 0 613 585" role="img" aria-label="Localisation sur la carte">
      {geo.departements.map((d) => (
        <path key={d.code} d={d.d} className="il-surf3" stroke="var(--surface)" strokeWidth="1" />
      ))}
      <circle cx={x} cy={y} r="12" fill="var(--accent)" stroke="var(--surface)" strokeWidth="4" />
    </svg>
  );
}
