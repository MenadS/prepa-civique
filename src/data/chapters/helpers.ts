import type { Chapter, RetenirItem, RetenirKind } from '../types';

type RawItem = [kind: RetenirKind, front: string, back: string, p: number, more?: string, img?: string];

/** Construit un chapitre : les éléments « à retenir » reçoivent un identifiant stable `chapitre#rang`.
 *  Règle de maintenance : ajouter les nouveaux éléments À LA FIN de la liste (les rangs servent au suivi des flashcards). */
export function chapter(c: Omit<Chapter, 'retenir'> & { retenir: RawItem[] }): Chapter {
  return {
    ...c,
    retenir: c.retenir.map(
      ([kind, front, back, p, more, img], i): RetenirItem => ({ id: `${c.id}#${i + 1}`, kind, front, back, p, more, img }),
    ),
  };
}
