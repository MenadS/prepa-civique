import { useEffect, useState } from 'react';
import type { RetenirItem } from '../data/types';
import { Kind, PageRef } from './ui';

/** Carte « À retenir » : le recto est toujours visible ; le verso peut être masqué pour s’auto-tester. */
export function RetenirCard({ item, hidden }: { item: RetenirItem; hidden: boolean }) {
  const [revealed, setRevealed] = useState(false);
  useEffect(() => setRevealed(false), [hidden]);
  const masked = hidden && !revealed;
  return (
    <div className={`retenir-item ${masked ? 'hidden' : ''}`}>
      <div className="row between">
        <Kind kind={item.kind} />
        <PageRef pages={item.p} />
      </div>
      <div className="front">{item.front}</div>
      <div
        className="back"
        onClick={() => setRevealed(true)}
        role={masked ? 'button' : undefined}
        tabIndex={masked ? 0 : undefined}
        aria-label={masked ? 'Afficher la réponse' : undefined}
        onKeyDown={(e) => {
          if (masked && (e.key === 'Enter' || e.key === ' ')) setRevealed(true);
        }}
      >
        {item.back}
      </div>
      {item.more && !masked && <div className="tiny muted">{item.more}</div>}
    </div>
  );
}
