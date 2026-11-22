import { defineConfig } from 'vitest/config';

// Réglages Vitest pour `ng test`.
// Un seul worker, fichiers testés l'un après l'autre : sur une machine chargée,
// lancer plusieurs workers en parallèle dépasse le délai de démarrage de Vitest.
export default defineConfig({
  test: {
    pool: 'threads',
    fileParallelism: false,
    maxWorkers: 1,
  },
});
