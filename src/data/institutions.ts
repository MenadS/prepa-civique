/**
 * Schémas interactifs des institutions (Livret p. 14 à 21, 70 à 75).
 * Coordonnées en pourcentage de la largeur (x) et en unités du viewBox (y) : le schéma
 * est dessiné dans un repère 100 × height. Chaque nœud est cliquable et renvoie
 * vers une explication, des pages du Livret et des questions d’entraînement.
 */

export interface SchemaNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w: number;
  tone: 'peuple' | 'legislatif' | 'executif' | 'judiciaire' | 'controle' | 'local' | 'europe' | 'ecole' | 'etat';
  explication: string[];
  p: number[];
  questions: string[];
  hors?: string;
}

export interface SchemaEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface Schema {
  id: string;
  title: string;
  intro: string;
  height: number;
  chapter: string;
  nodes: SchemaNode[];
  edges: SchemaEdge[];
}

export const SCHEMAS: Schema[] = [
  {
    id: 'pouvoirs',
    title: 'La séparation des pouvoirs',
    intro: 'Trois pouvoirs séparés et équilibrés, issus de la souveraineté du peuple et encadrés par la Constitution de 1958.',
    height: 92,
    chapter: 'sip-democratie',
    nodes: [
      { id: 'peuple', label: 'Le peuple souverain', sub: 'Citoyens de 18 ans et plus', x: 50, y: 9, w: 34, tone: 'peuple', explication: ['« La souveraineté nationale appartient au peuple qui l’exerce par ses représentants et par la voie du référendum » (article 3 de la Constitution).', 'Démocratie : « gouvernement du peuple, par le peuple et pour le peuple » (article 2).'], p: [14, 16], questions: ['sip-o42', 'pvr-l17'] },
      { id: 'parlement', label: 'Parlement', sub: 'Pouvoir législatif', x: 17, y: 42, w: 30, tone: 'legislatif', explication: ['Composé de l’Assemblée nationale (577 députés) et du Sénat (348 sénateurs).', 'Il écrit et vote les lois et contrôle le Gouvernement.'], p: [16, 18], questions: ['sip-o54', 'sip-l8', 'sip-l1', 'sip-l2'] },
      { id: 'president', label: 'Président de la République', sub: 'Chef de l’État et des armées', x: 50, y: 34, w: 30, tone: 'executif', explication: ['Élu au suffrage universel direct pour 5 ans, renouvelable une fois.', 'Il nomme le Premier ministre, puis les ministres sur proposition de celui-ci.', 'En cas de décès, le président du Sénat assure l’intérim.'], p: [16, 18, 47], questions: ['sip-o76', 'sip-o59', 'sip-o70'] },
      { id: 'gouvernement', label: 'Gouvernement', sub: 'Pouvoir exécutif : Premier ministre + ministres', x: 50, y: 62, w: 30, tone: 'executif', explication: ['Il détermine et conduit la politique de la Nation et fait appliquer les lois.', 'Le Premier ministre dirige l’action du Gouvernement.'], p: [16, 18], questions: ['sip-o62', 'sip-o77', 'sip-o40', 'sip-l20'] },
      { id: 'justice', label: 'Les juges', sub: 'Pouvoir judiciaire', x: 83, y: 42, w: 30, tone: 'judiciaire', explication: ['Ils rendent la justice : ils règlent les litiges et sanctionnent les infractions.', 'La justice est indépendante et rendue au nom du peuple français.'], p: [16, 17, 79], questions: ['sip-o64', 'dd-l20', 'dd-l21'] },
      { id: 'cc', label: 'Conseil constitutionnel', sub: 'Gardien de la Constitution', x: 17, y: 82, w: 30, tone: 'controle', explication: ['Il vérifie que les lois respectent la Constitution.', 'Il contrôle aussi la régularité des élections nationales.'], p: [17], questions: ['sip-o71'] },
      { id: 'constitution', label: 'Constitution du 4 octobre 1958', sub: 'Règles de la Ve République', x: 83, y: 82, w: 30, tone: 'controle', explication: ['Elle fixe l’organisation des pouvoirs. Elle a été adoptée par référendum.', 'Elle se modifie par référendum ou par le Parlement réuni en Congrès.'], p: [16, 45], questions: ['sip-o69', 'hgc-o136'] },
    ],
    edges: [
      { from: 'peuple', to: 'president', label: 'élit (5 ans)' },
      { from: 'peuple', to: 'parlement', label: 'élit les députés' },
      { from: 'president', to: 'gouvernement', label: 'nomme' },
      { from: 'parlement', to: 'gouvernement', label: 'contrôle', dashed: true },
      { from: 'cc', to: 'parlement', label: 'contrôle les lois', dashed: true },
    ],
  },
  {
    id: 'elections',
    title: 'Qui élit qui ?',
    intro: 'Suffrage universel direct : les citoyens votent eux-mêmes. Suffrage indirect : des élus votent à leur tour (cas des sénateurs).',
    height: 96,
    chapter: 'sip-vote',
    nodes: [
      { id: 'citoyens', label: 'Les citoyens', sub: 'Français de 18 ans et plus, inscrits sur les listes électorales', x: 50, y: 9, w: 44, tone: 'peuple', explication: ['Conditions : nationalité française, 18 ans, ne pas être privé de ses droits civiques, être inscrit sur les listes électorales.', 'Le vote est personnel et secret ; il n’est pas obligatoire, mais c’est un devoir civique.'], p: [17, 34], questions: ['sip-o45', 'sip-o50', 'sip-o44', 'sip-o51'] },
      { id: 'president', label: 'Président', sub: '5 ans · direct', x: 12, y: 40, w: 22, tone: 'executif', explication: ['Élu au suffrage universel direct pour 5 ans, renouvelable une fois.', 'Il faut 500 parrainages d’élus pour être candidat.'], p: [16], questions: ['sip-o59', 'sip-o72'] },
      { id: 'deputes', label: '577 députés', sub: '5 ans · direct', x: 37, y: 40, w: 22, tone: 'legislatif', explication: ['Élus lors des élections législatives, au suffrage universel direct, pour 5 ans.', 'Ils siègent à l’Assemblée nationale.'], p: [16], questions: ['sip-o53', 'sip-o58', 'sip-o60'] },
      { id: 'europeens', label: 'Députés européens', sub: '5 ans · direct', x: 63, y: 40, w: 22, tone: 'europe', explication: ['Tous les 5 ans, les citoyens européens élisent les députés du Parlement européen, qui siège à Strasbourg.', 'Les citoyens de l’UE installés en France votent aussi à ces élections.'], p: [17, 23], questions: ['sip-o93', 'sip-o94', 'sip-o85'] },
      { id: 'locaux', label: 'Élus locaux', sub: 'Conseillers municipaux, départementaux, régionaux · 6 ans', x: 87, y: 40, w: 24, tone: 'local', explication: ['Conseillers régionaux, départementaux et municipaux sont élus pour 6 ans.', 'Les citoyens de l’UE peuvent voter et être candidats aux élections municipales.'], p: [18, 19], questions: ['sip-o43', 'sip-o57', 'sip-o46'] },
      { id: 'senateurs', label: '348 sénateurs', sub: '6 ans · indirect', x: 50, y: 74, w: 26, tone: 'legislatif', explication: ['Élus au suffrage universel indirect : ce sont des élus, eux-mêmes choisis par les citoyens, qui votent pour eux.', 'Mandat de 6 ans.'], p: [14, 16, 18], questions: ['sip-l3', 'sip-o61', 'sip-l2'] },
      { id: 'maire', label: 'Le maire', sub: 'Élu par le conseil municipal', x: 87, y: 74, w: 24, tone: 'local', explication: ['Le maire et le conseil municipal sont élus pour 6 ans et gèrent la commune.', 'Le maire célèbre les mariages et tient l’état civil.'], p: [18, 19, 73], questions: ['sip-o67', 'sip-o48', 'sip-o47'], hors: 'Code général des collectivités territoriales : le maire est élu par le conseil municipal parmi ses membres.' },
    ],
    edges: [
      { from: 'citoyens', to: 'president', label: 'élisent' },
      { from: 'citoyens', to: 'deputes', label: 'élisent' },
      { from: 'citoyens', to: 'europeens', label: 'élisent' },
      { from: 'citoyens', to: 'locaux', label: 'élisent' },
      { from: 'locaux', to: 'senateurs', label: 'élisent', dashed: true },
      { from: 'locaux', to: 'maire', label: 'le conseil municipal élit', dashed: true },
    ],
  },
  {
    id: 'parlement',
    title: 'Assemblée nationale et Sénat',
    intro: 'Les deux chambres du Parlement votent les lois et contrôlent le Gouvernement, mais elles ne sont pas élues de la même façon.',
    height: 70,
    chapter: 'sip-democratie',
    nodes: [
      { id: 'parlement', label: 'Le Parlement', sub: 'Vote les lois · contrôle le Gouvernement', x: 50, y: 9, w: 46, tone: 'legislatif', explication: ['Le Parlement, composé de l’Assemblée nationale et du Sénat, vote les lois au nom du peuple et contrôle le Gouvernement.', 'Réuni en Congrès, il peut modifier la Constitution.'], p: [16, 18], questions: ['sip-o54', 'sip-l8', 'sip-o69'] },
      { id: 'an', label: 'Assemblée nationale', sub: '577 députés · 5 ans · suffrage direct', x: 25, y: 44, w: 42, tone: 'legislatif', explication: ['577 députés élus au suffrage universel direct lors des élections législatives.', 'Mandat de 5 ans.'], p: [16], questions: ['sip-l1', 'sip-o60', 'sip-o53'] },
      { id: 'senat', label: 'Sénat', sub: '348 sénateurs · 6 ans · suffrage indirect', x: 75, y: 44, w: 42, tone: 'legislatif', explication: ['348 sénateurs élus au suffrage universel indirect, par des élus.', 'Mandat de 6 ans.', 'Son président assure l’intérim du président de la République en cas de décès.'], p: [16, 18, 47], questions: ['sip-l2', 'sip-o61', 'sip-o70'] },
    ],
    edges: [
      { from: 'parlement', to: 'an' },
      { from: 'parlement', to: 'senat' },
    ],
  },
  {
    id: 'territoires',
    title: 'L’organisation territoriale',
    intro: 'Décentralisation : l’État confie des compétences aux collectivités territoriales. Il reste représenté sur place par les préfets.',
    height: 92,
    chapter: 'sip-territoires',
    nodes: [
      { id: 'etat', label: 'L’État', sub: 'Représenté par les préfets', x: 50, y: 9, w: 40, tone: 'etat', explication: ['Dans les territoires, l’État est représenté par les préfets de région et de département (ou des hauts commissaires dans certaines collectivités d’outre-mer).', 'Le préfet est nommé, il n’est pas élu.'], p: [19], questions: ['sip-o75', 'sip-l12'] },
      { id: 'region', label: '18 régions', sub: 'Conseil régional · 13 + 5 en outre-mer', x: 17, y: 42, w: 30, tone: 'local', explication: ['Administrées par les conseils régionaux.', 'Compétences : transports publics régionaux, développement économique, formation professionnelle, lycées publics.'], p: [19], questions: ['sip-o68', 'sip-l11', 'sip-l9', 'hgc-o207'] },
      { id: 'departement', label: '101 départements', sub: 'Conseil départemental · 96 + 5', x: 50, y: 42, w: 30, tone: 'local', explication: ['Administrés par les conseils départementaux.', 'Compétences : collèges publics, action sociale, routes départementales, protection de l’enfance, personnes âgées.', 'Le plus récent : Mayotte (2011).'], p: [19], questions: ['sip-o65', 'sip-o73', 'sip-l10'] },
      { id: 'commune', label: '34 875 communes', sub: 'Maire + conseil municipal', x: 83, y: 42, w: 30, tone: 'local', explication: ['Gérées par un maire et un conseil municipal élus pour 6 ans.', 'Compétences : écoles maternelles et élémentaires, état civil, routes communales, sport et culture.'], p: [19], questions: ['sip-o66', 'sip-l14', 'sip-l13'] },
      { id: 'interco', label: 'Intercommunalités', sub: 'Communautés de communes, métropoles…', x: 83, y: 76, w: 30, tone: 'local', explication: ['Les communes se regroupent pour gérer ensemble l’eau, les déchets ou les transports urbains.'], p: [19], questions: ['sip-l12'] },
      { id: 'outremer', label: 'Outre-mer', sub: '12 territoires', x: 17, y: 76, w: 30, tone: 'local', explication: ['12 territoires d’outre-mer, dont 5 départements et régions : Guadeloupe, Martinique, Guyane, La Réunion, Mayotte.'], p: [19, 20], questions: ['hgc-o204', 'hgc-l47', 'sip-o74'] },
    ],
    edges: [
      { from: 'etat', to: 'region', label: 'préfet de région', dashed: true },
      { from: 'etat', to: 'departement', label: 'préfet', dashed: true },
      { from: 'etat', to: 'commune', dashed: true },
      { from: 'commune', to: 'interco', label: 'se regroupent' },
      { from: 'region', to: 'outremer' },
    ],
  },
  {
    id: 'ecole',
    title: 'Le parcours scolaire',
    intro: 'L’instruction est obligatoire de 3 à 16 ans. L’inscription à l’école publique se fait à la mairie.',
    height: 84,
    chapter: 'vsf-famille',
    nodes: [
      { id: 'maternelle', label: 'École maternelle', sub: 'Dès 3 ans', x: 20, y: 12, w: 34, tone: 'ecole', explication: ['L’école maternelle accueille les enfants au début de l’instruction obligatoire, qui commence à 3 ans.', 'Gérée par la commune.'], p: [19, 75], questions: ['vsf-o252', 'vsf-o224', 'sip-o66'] },
      { id: 'elementaire', label: 'École élémentaire', sub: '6-11 ans · du CP au CM2', x: 62, y: 12, w: 34, tone: 'ecole', explication: ['Elle accueille les enfants de 6 à 11 ans. Avec la maternelle, elle forme l’école primaire.', 'Gérée par la commune.'], p: [19, 75], questions: ['vsf-l36', 'sip-o66'] },
      { id: 'college', label: 'Collège', sub: '4 années · géré par le département', x: 62, y: 46, w: 34, tone: 'ecole', explication: ['Établissement du secondaire qui accueille tous les élèves après l’école élémentaire, pendant quatre ans.', 'Les collèges publics sont gérés par le département.'], p: [19, 75], questions: ['vsf-o253', 'sip-o65'] },
      { id: 'lycee', label: 'Lycée', sub: 'Seconde, première, terminale · géré par la région', x: 20, y: 46, w: 34, tone: 'ecole', explication: ['Lycée général, technologique ou professionnel, en trois ans.', 'Les lycées publics sont gérés par la région.'], p: [19, 75], questions: ['vsf-l35', 'sip-l11'] },
      { id: 'obligation', label: 'Instruction obligatoire : 3 à 16 ans', sub: 'Amende et prison si non respectée', x: 41, y: 76, w: 62, tone: 'etat', explication: ['Les parents doivent scolariser leurs enfants de 3 à 16 ans. Sinon, ils risquent une amende et une peine de prison.', 'Seules les absences pour raisons de santé ou familiales sont acceptées.'], p: [36, 75], questions: ['vsf-o247', 'vsf-o248', 'vsf-o250', 'vsf-o251'] },
    ],
    edges: [
      { from: 'maternelle', to: 'elementaire', label: '6 ans' },
      { from: 'elementaire', to: 'college', label: '11 ans' },
      { from: 'college', to: 'lycee' },
    ],
  },
];

export const SCHEMA_BY_ID: Record<string, Schema> = Object.fromEntries(SCHEMAS.map((s) => [s.id, s]));
