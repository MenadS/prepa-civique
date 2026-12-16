/**
 * Données géographiques (Livret p. 19 à 21 et 49 à 52, 56, 60).
 * Coordonnées en [longitude, latitude] (WGS 84). Les tracés des fleuves sont simplifiés à visée pédagogique.
 */

export interface Region {
  id: string; // code utilisé dans departements.json
  nom: string;
  chefLieu: string;
  label: [number, number]; // position de l’étiquette
  color: string;
  infos: string[];
  p: number[];
}

export const REGIONS: Region[] = [
  { id: 'IDF', nom: 'Île-de-France', chefLieu: 'Paris', label: [2.5, 48.72], color: '#c8d3ec', infos: ['Paris, capitale de la France, traversée par la Seine.', 'Le Louvre (« La Joconde »), le musée d’Orsay, la tour Eiffel (1889), le château de Versailles.', 'Paris La Défense, plus grand quartier d’affaires d’Europe.'], p: [49, 54, 56] },
  { id: 'HDF', nom: 'Hauts-de-France', chefLieu: 'Lille', label: [2.75, 49.95], color: '#d9e6c5', infos: ['Lille, l’une des plus grandes villes de France.', 'Dunkerque, l’un des plus grands ports maritimes.', 'Le maroilles, fromage du Nord.'], p: [49, 50, 60] },
  { id: 'NOR', nom: 'Normandie', chefLieu: 'Rouen', label: [0.2, 49.05], color: '#f3dcc0', infos: ['Le Mont-Saint-Michel, abbaye sur un îlot rocheux (UNESCO).', 'Les plages du débarquement du 6 juin 1944.', 'Le Havre, grand port maritime ; le camembert.'], p: [44, 50, 56, 60] },
  { id: 'BRE', nom: 'Bretagne', chefLieu: 'Rennes', label: [-2.95, 48.15], color: '#cfe3e8', infos: ['La Bretagne et l’Ouest sont réputés pour l’élevage de vaches laitières et de porcs.', 'Une longue façade maritime sur la Manche et l’océan Atlantique.'], p: [49, 50] },
  { id: 'PDL', nom: 'Pays de la Loire', chefLieu: 'Nantes', label: [-0.85, 47.45], color: '#e7d6ec', infos: ['Nantes, ancien principal port négrier français.', 'Le port de Nantes-Saint-Nazaire, à l’embouchure de la Loire.'], p: [42, 50] },
  { id: 'CVL', nom: 'Centre-Val de Loire', chefLieu: 'Orléans', label: [1.6, 47.35], color: '#f6e7b5', infos: ['La Loire, plus long fleuve de France, célèbre pour ses châteaux.', 'Une partie du bassin parisien, connu pour la culture du blé et de la betterave.'], p: [50, 51] },
  { id: 'GES', nom: 'Grand Est', chefLieu: 'Strasbourg', label: [5.6, 48.7], color: '#d6dff2', infos: ['Strasbourg, siège du Parlement européen.', 'Le Rhin, frontière avec l’Allemagne ; le massif des Vosges.', 'Reims, ville du sacre des rois ; les vignobles de Champagne.'], p: [23, 39, 50, 51] },
  { id: 'BFC', nom: 'Bourgogne-Franche-Comté', chefLieu: 'Dijon', label: [4.75, 47.2], color: '#ead1c7', infos: ['Les vignobles de Bourgogne ; le bœuf bourguignon.', 'Le massif du Jura, à la frontière suisse.'], p: [50, 51, 60] },
  { id: 'NAQ', nom: 'Nouvelle-Aquitaine', chefLieu: 'Bordeaux', label: [0.35, 45.3], color: '#d4ead9', infos: ['Bordeaux, sur la Garonne ; un terroir célèbre pour ses vignobles.', 'La grotte de Lascaux (Dordogne) et ses peintures préhistoriques.'], p: [50, 51, 52] },
  { id: 'ARA', nom: 'Auvergne-Rhône-Alpes', chefLieu: 'Lyon', label: [4.55, 45.45], color: '#f2d4d4', infos: ['Lyon, sur le Rhône, l’une des plus grandes villes de France.', 'Les Alpes, le Mont-Blanc (4 810 m) et de nombreuses stations de ski.', 'Le Massif central.'], p: [21, 49, 51] },
  { id: 'OCC', nom: 'Occitanie', chefLieu: 'Toulouse', label: [2.4, 43.75], color: '#f5dcc8', infos: ['Toulouse, sur la Garonne.', 'Les Pyrénées, frontière avec l’Espagne.', 'Montpellier : premier mariage entre personnes de même sexe (29 mai 2013) ; le festival de jazz de Marciac.'], p: [46, 51, 53] },
  { id: 'PAC', nom: 'Provence-Alpes-Côte d’Azur', chefLieu: 'Marseille', label: [6.15, 43.95], color: '#d7e9f2', infos: ['Marseille et le port de Marseille-Fos, sur la Méditerranée.', 'Avignon : le Palais des Papes (UNESCO) et le festival de théâtre.', 'Nice ; le festival du cinéma de Cannes.'], p: [50, 53, 56] },
  { id: 'COR', nom: 'Corse', chefLieu: 'Ajaccio', label: [9.05, 42.15], color: '#e3e8c9', infos: ['Île de la mer Méditerranée.', 'Le brocciu, fromage corse.'], p: [21, 60] },
];

export const REGION_BY_ID: Record<string, Region> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

export interface City {
  id: string;
  nom: string;
  coord: [number, number];
  type: 'capitale' | 'chef-lieu' | 'ville' | 'port' | 'site';
  info: string;
  p: number[];
}

export const CITIES: City[] = [
  { id: 'paris', nom: 'Paris', coord: [2.352, 48.857], type: 'capitale', info: 'Capitale de la France, chef-lieu de l’Île-de-France, traversée par la Seine.', p: [49, 51] },
  { id: 'lyon', nom: 'Lyon', coord: [4.836, 45.764], type: 'chef-lieu', info: 'Chef-lieu d’Auvergne-Rhône-Alpes, sur le Rhône.', p: [21, 49, 51] },
  { id: 'marseille', nom: 'Marseille', coord: [5.37, 43.297], type: 'chef-lieu', info: 'Chef-lieu de Provence-Alpes-Côte d’Azur ; port de Marseille-Fos.', p: [21, 49, 50] },
  { id: 'lille', nom: 'Lille', coord: [3.057, 50.629], type: 'chef-lieu', info: 'Chef-lieu des Hauts-de-France.', p: [21, 49] },
  { id: 'toulouse', nom: 'Toulouse', coord: [1.444, 43.605], type: 'chef-lieu', info: 'Chef-lieu de l’Occitanie, sur la Garonne.', p: [21, 49, 51] },
  { id: 'bordeaux', nom: 'Bordeaux', coord: [-0.579, 44.838], type: 'chef-lieu', info: 'Chef-lieu de la Nouvelle-Aquitaine, sur la Garonne ; célèbre pour ses vignobles.', p: [21, 49, 50, 51] },
  { id: 'nantes', nom: 'Nantes', coord: [-1.554, 47.218], type: 'chef-lieu', info: 'Chef-lieu des Pays de la Loire, sur la Loire ; principal port négrier au XVIIIe siècle.', p: [21, 42, 49] },
  { id: 'strasbourg', nom: 'Strasbourg', coord: [7.752, 48.573], type: 'chef-lieu', info: 'Chef-lieu du Grand Est, sur le Rhin ; siège du Parlement européen.', p: [21, 23, 49] },
  { id: 'rennes', nom: 'Rennes', coord: [-1.678, 48.117], type: 'chef-lieu', info: 'Chef-lieu de la Bretagne.', p: [21] },
  { id: 'rouen', nom: 'Rouen', coord: [1.1, 49.443], type: 'chef-lieu', info: 'Chef-lieu de la Normandie, sur la Seine.', p: [21] },
  { id: 'orleans', nom: 'Orléans', coord: [1.909, 47.903], type: 'chef-lieu', info: 'Chef-lieu du Centre-Val de Loire, sur la Loire.', p: [21] },
  { id: 'dijon', nom: 'Dijon', coord: [5.041, 47.322], type: 'chef-lieu', info: 'Chef-lieu de la Bourgogne-Franche-Comté.', p: [21] },
  { id: 'ajaccio', nom: 'Ajaccio', coord: [8.739, 41.919], type: 'chef-lieu', info: 'Chef-lieu de la Corse.', p: [21] },
  { id: 'nice', nom: 'Nice', coord: [7.262, 43.71], type: 'ville', info: 'L’une des plus grandes villes de France, sur la Méditerranée.', p: [49] },
  { id: 'le-havre', nom: 'Le Havre', coord: [0.108, 49.494], type: 'port', info: 'Grand port maritime, à l’embouchure de la Seine.', p: [50] },
  { id: 'dunkerque', nom: 'Dunkerque', coord: [2.377, 51.034], type: 'port', info: 'Grand port maritime sur la mer du Nord.', p: [50] },
  { id: 'saint-nazaire', nom: 'Saint-Nazaire', coord: [-2.214, 47.273], type: 'port', info: 'Port de Nantes-Saint-Nazaire, à l’embouchure de la Loire.', p: [50] },
  { id: 'reims', nom: 'Reims', coord: [4.032, 49.258], type: 'site', info: 'Les rois de France y étaient couronnés, dans la cathédrale.', p: [39] },
  { id: 'versailles', nom: 'Versailles', coord: [2.12, 48.805], type: 'site', info: 'Château construit par Louis XIV, le « Roi-Soleil ».', p: [39] },
  { id: 'mont-saint-michel', nom: 'Mont-Saint-Michel', coord: [-1.511, 48.636], type: 'site', info: 'Abbaye sur un îlot rocheux, en Normandie (UNESCO).', p: [56] },
  { id: 'avignon', nom: 'Avignon', coord: [4.806, 43.949], type: 'site', info: 'Palais des Papes (gothique, XIVe siècle, UNESCO) ; festival de théâtre.', p: [53, 56] },
  { id: 'lascaux', nom: 'Lascaux', coord: [1.168, 45.054], type: 'site', info: 'Grotte ornée de peintures préhistoriques (Dordogne).', p: [52] },
  { id: 'cannes', nom: 'Cannes', coord: [7.017, 43.553], type: 'site', info: 'Festival international du cinéma.', p: [53] },
  { id: 'plages-debarquement', nom: 'Plages du débarquement', coord: [-0.75, 49.37], type: 'site', info: 'Débarquement allié du 6 juin 1944, en Normandie.', p: [44] },
];

export interface River {
  id: string;
  nom: string;
  info: string;
  points: [number, number][];
  p: number[];
}

export const RIVERS: River[] = [
  { id: 'seine', nom: 'La Seine', info: 'Elle traverse Paris et rejoint la Manche au Havre.', p: [51], points: [[4.72, 47.49], [4.57, 47.86], [4.36, 48.1], [4.08, 48.3], [3.5, 48.49], [2.95, 48.38], [2.66, 48.54], [2.42, 48.8], [2.35, 48.86], [2.23, 48.93], [2.05, 48.95], [1.72, 48.99], [1.49, 49.09], [1.2, 49.3], [1.1, 49.44], [0.8, 49.42], [0.4, 49.45], [0.15, 49.47]] },
  { id: 'loire', nom: 'La Loire', info: 'Le plus long fleuve de France, célèbre pour ses châteaux ; il passe à Orléans, Tours et Nantes.', p: [51], points: [[4.22, 44.84], [3.98, 45.08], [4.12, 45.33], [4.2, 45.6], [4.07, 46.04], [3.98, 46.48], [3.46, 46.83], [3.16, 46.99], [2.95, 47.3], [2.63, 47.69], [2.2, 47.85], [1.91, 47.9], [1.33, 47.59], [0.69, 47.39], [0.2, 47.27], [-0.08, 47.26], [-0.55, 47.4], [-1.0, 47.35], [-1.55, 47.21], [-1.9, 47.25], [-2.2, 47.27]] },
  { id: 'garonne', nom: 'La Garonne', info: 'Elle prend sa source dans les Pyrénées et passe à Toulouse et Bordeaux.', p: [51], points: [[0.75, 42.9], [0.72, 43.11], [1.1, 43.3], [1.33, 43.46], [1.44, 43.6], [1.25, 43.85], [1.1, 44.04], [0.62, 44.2], [0.17, 44.5], [-0.25, 44.55], [-0.57, 44.84], [-0.53, 45.04], [-0.75, 45.3], [-1.06, 45.58]] },
  { id: 'rhone', nom: 'Le Rhône', info: 'Venu de Suisse, il passe à Lyon et Avignon avant de rejoindre la Méditerranée.', p: [51], points: [[6.14, 46.2], [5.82, 46.11], [5.83, 45.96], [5.7, 45.75], [5.2, 45.78], [4.84, 45.75], [4.87, 45.52], [4.89, 44.93], [4.75, 44.56], [4.81, 43.95], [4.63, 43.68], [4.83, 43.33]] },
  { id: 'rhin', nom: 'Le Rhin', info: 'Il marque une partie de la frontière avec l’Allemagne et passe à Strasbourg.', p: [51], points: [[7.59, 47.56], [7.57, 48.0], [7.7, 48.3], [7.8, 48.57], [8.0, 48.8], [8.23, 48.97]] },
];

export interface Mountain {
  id: string;
  nom: string;
  info: string;
  coord: [number, number];
  p: number[];
}

export const MOUNTAINS: Mountain[] = [
  { id: 'alpes', nom: 'Les Alpes', info: 'Frontière avec l’Italie ; le Mont-Blanc (4 810 m), plus haut sommet de France et d’Europe ; stations de ski.', coord: [6.55, 45.15], p: [51] },
  { id: 'pyrenees', nom: 'Les Pyrénées', info: 'Frontière avec l’Espagne.', coord: [0.6, 42.85], p: [51] },
  { id: 'massif-central', nom: 'Le Massif central', info: 'Massif au centre-sud du pays.', coord: [2.9, 45.35], p: [51] },
  { id: 'jura', nom: 'Le Jura', info: 'Massif à la frontière avec la Suisse.', coord: [6.0, 46.75], p: [51] },
  { id: 'vosges', nom: 'Les Vosges', info: 'Massif de l’est de la France.', coord: [6.95, 48.1], p: [51] },
];

export const MONT_BLANC: [number, number] = [6.865, 45.833];

export const SEAS = [
  { id: 'manche', nom: 'La Manche', coord: [-2.6, 49.75] as [number, number], info: 'Entre la France et l’Angleterre.' },
  { id: 'mer-du-nord', nom: 'Mer du Nord', coord: [2.4, 51.35] as [number, number], info: 'Au nord, au large de Dunkerque.' },
  { id: 'atlantique', nom: 'Océan Atlantique', coord: [-3.6, 46.3] as [number, number], info: 'Façade ouest du pays.' },
  { id: 'mediterranee', nom: 'Mer Méditerranée', coord: [5.3, 42.55] as [number, number], info: 'Au sud ; elle borde la Corse.' },
];

export const NEIGHBOURS = [
  { nom: 'Belgique', coord: [4.4, 50.75] as [number, number] },
  { nom: 'Luxembourg', coord: [6.1, 49.75] as [number, number] },
  { nom: 'Allemagne', coord: [8.6, 49.35] as [number, number] },
  { nom: 'Suisse', coord: [7.6, 46.85] as [number, number] },
  { nom: 'Italie', coord: [8.1, 45.1] as [number, number] },
  { nom: 'Monaco', coord: [7.75, 43.55] as [number, number] },
  { nom: 'Espagne', coord: [-1.9, 42.65] as [number, number] },
  { nom: 'Andorre', coord: [1.55, 42.55] as [number, number] },
];

export interface Territory {
  id: string; // clé dans monde.json
  nom: string;
  statut: 'drom' | 'autre';
  ocean: string;
  infos: string[];
  p: number[];
}

export const TERRITORIES: Territory[] = [
  { id: 'guadeloupe', nom: 'Guadeloupe', statut: 'drom', ocean: 'Antilles (mer des Caraïbes, océan Atlantique)', infos: ['Département et région d’outre-mer.', 'Fait partie des Antilles françaises ; volcan actif.'], p: [19, 20, 51] },
  { id: 'martinique', nom: 'Martinique', statut: 'drom', ocean: 'Antilles (mer des Caraïbes, océan Atlantique)', infos: ['Département et région d’outre-mer.', 'Fait partie des Antilles françaises ; volcan actif.'], p: [19, 20, 51] },
  { id: 'guyane', nom: 'Guyane', statut: 'drom', ocean: 'Amérique du Sud (océan Atlantique)', infos: ['Département et région d’outre-mer, voisin du Brésil et du Suriname.', 'La forêt amazonienne : la plus grande forêt française (8 millions d’hectares).', 'Les fusées Ariane décollent de Kourou.'], p: [19, 20, 50, 52] },
  { id: 'reunion', nom: 'La Réunion', statut: 'drom', ocean: 'Océan Indien', infos: ['Département et région d’outre-mer, au sud-est de l’Afrique.', 'Le Piton de la Fournaise (2 600 m), volcan très actif (UNESCO).'], p: [19, 20, 51] },
  { id: 'mayotte', nom: 'Mayotte', statut: 'drom', ocean: 'Océan Indien', infos: ['101e département, le plus récent (2011).', 'Présence de volcans.'], p: [19, 20, 51] },
  { id: 'saint-martin', nom: 'Saint-Martin', statut: 'autre', ocean: 'Antilles (mer des Caraïbes)', infos: ['Fait partie des Antilles françaises.'], p: [20] },
  { id: 'saint-barthelemy', nom: 'Saint-Barthélemy', statut: 'autre', ocean: 'Antilles (mer des Caraïbes)', infos: ['Fait partie des Antilles françaises.'], p: [20] },
  { id: 'saint-pierre-et-miquelon', nom: 'Saint-Pierre-et-Miquelon', statut: 'autre', ocean: 'Océan Atlantique Nord, près du Canada', infos: ['Archipel au large de l’Amérique du Nord.'], p: [20] },
  { id: 'nouvelle-caledonie', nom: 'Nouvelle-Calédonie', statut: 'autre', ocean: 'Océan Pacifique', infos: ['Territoire d’outre-mer au statut particulier, dans le Pacifique Sud.'], p: [20] },
  { id: 'polynesie', nom: 'Polynésie française', statut: 'autre', ocean: 'Océan Pacifique', infos: ['Ensemble d’îles du Pacifique Sud, dont Tahiti.'], p: [20] },
  { id: 'wallis-et-futuna', nom: 'Wallis-et-Futuna', statut: 'autre', ocean: 'Océan Pacifique', infos: ['Îles du Pacifique Sud.'], p: [20] },
  { id: 'taaf', nom: 'Terres australes et antarctiques françaises', statut: 'autre', ocean: 'Océan Indien austral et Antarctique', infos: ['Îles du sud de l’océan Indien et terre Adélie en Antarctique.'], p: [20] },
];

export const KEY_FIGURES = [
  { label: 'Habitants (2025)', value: '68,6 millions', p: 49 },
  { label: 'Superficie', value: '675 000 km²', p: 49 },
  { label: 'Régions', value: '18 (13 + 5 en outre-mer)', p: 19 },
  { label: 'Départements', value: '101 (96 + 5)', p: 19 },
  { label: 'Communes (2025)', value: '34 875', p: 19 },
  { label: 'Côtes métropolitaines', value: '5 500 km', p: 49 },
  { label: 'Pays frontaliers', value: '8', p: 49 },
  { label: 'Territoires d’outre-mer', value: '12', p: 20 },
];
