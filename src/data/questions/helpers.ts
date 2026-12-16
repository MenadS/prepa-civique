import type { Question, ThemeId } from '../types';

/**
 * Ligne compacte de la banque de questions.
 * - id : « o12 » = question n° 12 de la liste officielle des questions de connaissance (mention naturalisation),
 *        « l3 » = question construite à partir du Livret, « s4 » = mise en situation construite à partir du Livret.
 * - choices : la BONNE réponse est toujours en premier ; l'application mélange l'ordre à l'affichage.
 * - hors : précision qui n'est pas développée dans le Livret (référence officielle complémentaire).
 */
export type Row = [
  id: string,
  sub: string,
  chapter: string,
  question: string,
  choices: [string, string, string, string],
  explanation: string,
  pages: number[],
  hors?: string,
];

export function build(theme: ThemeId, rows: Row[]): Question[] {
  return rows.map(([id, sub, chapter, question, choices, explanation, pages, hors]) => {
    const kind = id[0];
    const num = Number(id.slice(1));
    return {
      id: `${theme}-${id}`,
      theme,
      sub: kind === 's' ? 'situation' : sub,
      chapter,
      type: kind === 's' ? 'situation' : 'connaissance',
      question,
      choices,
      explanation,
      pages,
      source: kind === 'o' ? 'officielle' : kind === 's' ? 'situation' : 'livret',
      officialNo: kind === 'o' ? num : undefined,
      horsLivret: hors,
    } satisfies Question;
  });
}
