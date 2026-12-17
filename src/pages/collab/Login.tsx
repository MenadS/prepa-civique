import { useState } from 'react';
import { authMessage, login } from '../../collab/auth';
import { PLAYERS } from '../../collab/players';
import { Emblem } from '../../collab/ui';

export function LoginCard() {
  const [who, setWho] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!who) return;
    setBusy(true);
    setError(null);
    try {
      await login(who, password);
    } catch (err) {
      setError(authMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card login-card fade-in" aria-labelledby="h-login">
      <div className="eyebrow">Connexion</div>
      <h2 id="h-login">Qui joue sur cet appareil ?</h2>
      <div className="player-pick" role="radiogroup" aria-label="Choisir son joueur">
        {PLAYERS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={who === p.id}
            className={`player-option t-${p.id} ${who === p.id ? 'on' : ''}`}
            onClick={() => {
              setWho(p.id);
              setError(null);
            }}
          >
            <Emblem id={p.id} size={56} />
            <span>
              <strong>{p.label}</strong>
              <small>{p.team}</small>
            </span>
          </button>
        ))}
      </div>
      {who && (
        <form className="stack fade-in" onSubmit={submit} style={{ marginTop: '1rem' }}>
          <label className="field">
            <span>Mot de passe</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoFocus
            />
          </label>
          {error && (
            <div className="callout bad" role="alert">
              {error}
            </div>
          )}
          <button className="btn primary block" disabled={busy || password.length < 6}>
            {busy ? 'Connexion…' : 'Se connecter'}
          </button>
          <p className="tiny muted" style={{ margin: 0 }}>
            La connexion reste active sur cet appareil. Chaque joueur peut se connecter sur plusieurs appareils (Android, iPhone, ordinateur).
          </p>
        </form>
      )}
    </section>
  );
}
