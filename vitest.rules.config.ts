import { defineConfig } from 'vitest/config';

// Tests des règles Firestore : nécessitent l’émulateur (npm run test:rules).
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: 15000, fileParallelism: false },
});
