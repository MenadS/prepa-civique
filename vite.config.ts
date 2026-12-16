import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base './' : l'application fonctionne depuis n'importe quel dossier (GitHub Pages, fichier local, WebView Android).
export default defineConfig({
  base: './',
  plugins: [react()],
  // Un seul paquet JavaScript (≈ 280 ko compressé) : tout le contenu est disponible hors connexion dès le premier chargement.
  build: { chunkSizeWarningLimit: 1200 },
  test: { globals: true, environment: 'node' },
});
