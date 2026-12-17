import { useState } from 'react';
import { disableSync, enableSync, generateCode, normalizeCode, syncConfigured, syncNow, useSyncStatus } from '../lib/sync';

function when(t: number | null): string {
  if (!t) return 'jamais';
  const d = new Date(t);
  const sameDay = new Date().toDateString() === d.toDateString();
  const hm = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return sameDay ? `aujourd’hui à ${hm}` : `le ${d.toLocaleDateString('fr-FR')} à ${hm}`;
}

const PHASE: Record<string, string> = {
  syncing: '⏳ Synchronisation en cours…',
  ok: '✅ Synchronisée',
  offline: '📴 Hors connexion : la synchronisation reprendra au retour du réseau',
  error: '⚠️ La dernière synchronisation a échoué',
};

/** Synchroniser la progression entre plusieurs appareils avec un simple code, sans compte ni e-mail. */
export function SyncCard() {
  const status = useSyncStatus();
  const [mode, setMode] = useState<'idle' | 'join' | 'created'>('idle');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  if (!syncConfigured) return null;

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* copie refusée : le code reste affiché */
    }
  }

  if (status.code) {
    return (
      <section className="card stack" style={{ gap: '0.6rem' }} aria-labelledby="sync-title">
        <h2 id="sync-title" style={{ margin: 0 }}>
          Synchroniser mes appareils
        </h2>
        {mode === 'created' && (
          <p className="small" style={{ margin: 0 }}>
            <strong>Notez ce code</strong> (capture d’écran, note…) : il est le seul moyen de retrouver votre progression. Saisissez-le sur vos autres appareils.
          </p>
        )}
        <div className="row" style={{ alignItems: 'center' }}>
          <code className="sync-code" aria-label="Votre code de synchronisation">
            {status.code}
          </code>
          <button className="btn small" onClick={() => copy(status.code!)}>
            {copied ? 'Copié ✓' : 'Copier'}
          </button>
        </div>
        <p className="small muted" style={{ margin: 0 }} role="status">
          {PHASE[status.phase] ?? ''} · dernière synchronisation : {when(status.last)}
        </p>
        <p className="small muted" style={{ margin: 0 }}>
          Votre progression est enregistrée en ligne sous ce code, sans nom ni e-mail. Gardez-le pour vous : toute personne qui le connaît peut voir et modifier cette progression.
        </p>
        <div className="row">
          <button className="btn small" onClick={() => void syncNow()} disabled={status.phase === 'syncing'}>
            🔄 Synchroniser maintenant
          </button>
          <button
            className="btn small ghost"
            onClick={() => {
              if (window.confirm('Arrêter la synchronisation sur cet appareil ? La progression reste enregistrée ici et en ligne ; vous pourrez la reprendre avec le même code.')) {
                disableSync();
                setMode('idle');
              }
            }}
          >
            Arrêter sur cet appareil
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card stack" style={{ gap: '0.6rem' }} aria-labelledby="sync-title">
      <h2 id="sync-title" style={{ margin: 0 }}>
        Synchroniser mes appareils
      </h2>
      <p className="small muted" style={{ margin: 0 }}>
        Retrouvez la même progression sur votre téléphone, votre tablette et votre ordinateur. Pas de compte ni d’e-mail : un simple code à saisir sur chaque appareil.
      </p>
      {mode === 'join' ? (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const code = normalizeCode(input);
            if (!code) {
              setError('Code invalide : il comporte 12 caractères, par exemple K7QF-M2XP-9TDA.');
              return;
            }
            setError('');
            void enableSync(code);
            setMode('idle');
          }}
        >
          <input
            className="input"
            id="sync-code-input"
            aria-label="Code de synchronisation"
            placeholder="XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ maxWidth: '14rem', fontFamily: 'ui-monospace, monospace', fontSize: '16px' }}
          />
          <button className="btn small primary" type="submit">
            Valider
          </button>
          <button className="btn small ghost" type="button" onClick={() => setMode('idle')}>
            Annuler
          </button>
        </form>
      ) : (
        <div className="row">
          <button
            className="btn small primary"
            onClick={() => {
              void enableSync(generateCode());
              setMode('created');
            }}
          >
            Créer mon code
          </button>
          <button className="btn small" onClick={() => setMode('join')}>
            J’ai déjà un code
          </button>
        </div>
      )}
      {error && (
        <p className="small" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      <p className="small muted" style={{ margin: 0 }}>
        Si cet appareil contient déjà une progression, elle est fusionnée avec celle du code : rien n’est perdu.
      </p>
    </section>
  );
}
