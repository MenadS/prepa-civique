import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Version Android (npm run build:android) : la WebView réserve elle-même la place des barres système.
// On retire donc viewport-fit=cover pour que l'en-tête ne passe pas sous la barre d'état.
const androidViewport = (): Plugin => ({
  name: 'android-viewport',
  transformIndexHtml: (html) => html.replace(', viewport-fit=cover', ''),
});

// base './' : l'application fonctionne depuis n'importe quel dossier (GitHub Pages, fichier local, WebView Android).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'android' ? [androidViewport()] : [])],
  // Un seul paquet JavaScript (≈ 500 ko compressé, dont ≈ 220 ko pour Firebase) : tout le contenu
  // est disponible hors connexion dès le premier chargement.
  build: { chunkSizeWarningLimit: 2000, outDir: mode === 'android' ? 'dist-android' : 'dist' },
  test: { globals: true, environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
}));
