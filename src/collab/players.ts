import type { ThemeId } from '../lib/theme';

/** Joueurs de la V2. Pour en ajouter un : une entrée ici, son compte Firebase, son adresse dans firestore.rules. */
export interface PlayerDef {
  id: string;
  short: string;
  team: string;
  label: string;
  number: number;
  theme: ThemeId;
  /** Couleurs de l’emblème (dessin original inspiré des couleurs du club, sans logo officiel). */
  colors: [string, string];
  ink: string;
}

export const PLAYERS: PlayerDef[] = [
  { id: 'oa', short: 'OA', team: 'Olympique Akbou', label: 'OA – Joueur 1', number: 1, theme: 'oa', colors: ['#ffffff', '#5bbcf0'], ink: '#0b4f80' },
  { id: 'jsk', short: 'JSK', team: 'Jeunesse Sportive de Kabylie', label: 'JSK – Joueur 2', number: 2, theme: 'jsk', colors: ['#f5cc00', '#0b7a3b'], ink: '#0b5a2c' },
];
export const PLAYER_BY_ID: Record<string, PlayerDef> = Object.fromEntries(PLAYERS.map((p) => [p.id, p]));

/** Domaine des adresses de connexion (réservé, n’envoie jamais de courriel). */
export const EMAIL_DOMAIN = 'joueurs.invalid';
export const emailOf = (id: string) => `${id}@${EMAIL_DOMAIN}`;
export function idOfEmail(email: string | null | undefined): string | null {
  if (!email || !email.endsWith(`@${EMAIL_DOMAIN}`)) return null;
  const id = email.slice(0, -EMAIL_DOMAIN.length - 1);
  return PLAYER_BY_ID[id] ? id : null;
}
export const othersOf = (id: string) => PLAYERS.filter((p) => p.id !== id);
export const shortOf = (id: string) => PLAYER_BY_ID[id]?.short ?? id.toUpperCase();
