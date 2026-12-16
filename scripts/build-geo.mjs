// Génère les données cartographiques utilisées par l'application (exécuté une fois : npm run geo).
// Sources :
//  - Départements métropolitains : @svg-maps/france.departments (CC BY 4.0, Victor Cazanave), projection Mercator.
//  - Terres émergées du monde : world-atlas / Natural Earth 110m (domaine public, paquet ISC).
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const require = createRequire(import.meta.url);
const deps = (await import('@svg-maps/france.departments')).default;

// Rattachement des 96 départements métropolitains aux 13 régions (découpage en vigueur depuis 2016).
const REGIONS = {
  ARA: ['01', '03', '07', '15', '26', '38', '42', '43', '63', '69', '73', '74'],
  BFC: ['21', '25', '39', '58', '70', '71', '89', '90'],
  BRE: ['22', '29', '35', '56'],
  CVL: ['18', '28', '36', '37', '41', '45'],
  COR: ['2A', '2B'],
  GES: ['08', '10', '51', '52', '54', '55', '57', '67', '68', '88'],
  HDF: ['02', '59', '60', '62', '80'],
  IDF: ['75', '77', '78', '91', '92', '93', '94', '95'],
  NOR: ['14', '27', '50', '61', '76'],
  NAQ: ['16', '17', '19', '23', '24', '33', '40', '47', '64', '79', '86', '87'],
  OCC: ['09', '11', '12', '30', '31', '32', '34', '46', '48', '65', '66', '81', '82'],
  PDL: ['44', '49', '53', '72', '85'],
  PAC: ['04', '05', '06', '13', '83', '84'],
};
const regionOf = {};
for (const [r, list] of Object.entries(REGIONS)) for (const d of list) regionOf[d] = r;

const departements = deps.locations.map((l) => {
  if (!regionOf[l.id]) throw new Error('Département sans région : ' + l.id);
  return { code: l.id, nom: l.name, region: regionOf[l.id], d: l.path };
});
writeFileSync(
  new URL('../src/data/geo/departements.json', import.meta.url),
  JSON.stringify({ viewBox: deps.viewBox, source: 'svg-maps/france.departments — CC BY 4.0 (Victor Cazanave)', departements }),
);

// Carte du monde (outre-mer)
const land = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'));
const W = 960, H = 470;
const projection = geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: 'Sphere' });
const path = geoPath(projection);
const landPath = path(feature(land, land.objects.land));
const spherePath = path({ type: 'Sphere' });
const TERRITOIRES = {
  guadeloupe: [-61.58, 16.25], martinique: [-61.02, 14.64], guyane: [-53.1, 4.0], reunion: [55.54, -21.12],
  mayotte: [45.14, -12.83], 'nouvelle-caledonie': [165.6, -21.3], polynesie: [-149.4, -17.6],
  'saint-martin': [-63.05, 18.07], 'saint-barthelemy': [-62.83, 17.9], 'saint-pierre-et-miquelon': [-56.18, 46.88],
  taaf: [70.22, -49.35], 'wallis-et-futuna': [-176.2, -13.77], metropole: [2.35, 46.6],
};
const points = Object.fromEntries(Object.entries(TERRITOIRES).map(([k, c]) => [k, projection(c).map((v) => Math.round(v * 10) / 10)]));
writeFileSync(
  new URL('../src/data/geo/monde.json', import.meta.url),
  JSON.stringify({ width: W, height: H, land: landPath, sphere: spherePath, points, source: 'Natural Earth 110m via world-atlas' }),
);
console.log('OK', departements.length, 'départements');
