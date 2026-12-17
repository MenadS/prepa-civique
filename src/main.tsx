import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startSync } from './lib/sync';
import { applyTheme } from './lib/theme';
import { startCollab } from './collab';
import './styles.css';

// Thème (et mode sombre) appliqué avant le premier affichage.
applyTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Pas de service worker dans l'APK Android : tous les fichiers y sont déjà embarqués.
if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.MODE !== 'android') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  });
}

startSync();
startCollab();
