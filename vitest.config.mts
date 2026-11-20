import { defineConfig } from 'vitest/config';

// Tests des bibliothèques de packages/ et des outils de tools/.
// Les tests Angular (apps/web) passent par `ng test`.
export default defineConfig({
  test: {
    include: ['packages/**/*.{test,spec}.ts', 'tools/**/*.{test,spec}.ts'],
    exclude: ['**/node_modules/**', '**/dist/**'],
    passWithNoTests: true,
  },
});
