# Minka-Tech

Monorepo pnpm (Node 24, TypeScript strict).

- `apps/web` : application Angular 21 (standalone, zoneless, SCSS, routing). Ses règles Angular sont dans `apps/web/.claude/CLAUDE.md`.
- Générer du code Angular : `pnpm --filter @minka/web ng generate ...`.

- `apps/*` : applications ; `packages/*` : code partagé ; `tools/*` : outils internes.
- `specs/` contient les spécifications : les lire avant d'implémenter une fonctionnalité.
- `task/` contient les tâches en cours.
- Lint : `pnpm lint` (oxlint). Format : `pnpm format` (oxfmt). Tests : `pnpm test` (vitest).
- Les bibliothèques de `packages/` étendent `tsconfig.base.json` ; `apps/web` garde son tsconfig Angular.
- Utiliser pnpm uniquement (pas npm ni yarn).
