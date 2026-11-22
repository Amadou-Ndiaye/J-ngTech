# Minka-Tech — JàngTech

Monorepo du projet JàngTech (Node 24, TypeScript strict ; PHP 8.3+ pour l'API).

- `apps/web` : application Angular 21 (standalone, zoneless, SCSS, routing). Ses règles Angular sont dans `apps/web/.claude/CLAUDE.md`.
- Générer du code Angular : `pnpm --filter @minka/web ng generate ...`.
- `apps/api` : API REST Laravel 13 (MariaDB/MySQL via XAMPP en local). Dépendances gérées par Composer ; exclue du workspace pnpm. Tests : `php artisan test` (base `jangtech_test`).

- `apps/*` : applications ; `packages/*` : code partagé ; `tools/*` : outils internes.
- `specs/` contient les spécifications : les lire avant d'implémenter une fonctionnalité. Le cahier des charges est `specs/cahier-des-charges.md`.
- `task/` contient les tâches en cours.
- Lint : `pnpm lint` (oxlint). Format : `pnpm format` (oxfmt) ; PHP : `vendor/bin/pint`. Tests : `pnpm test` (front) et `pnpm test:api` (API).
- Les bibliothèques de `packages/` étendent `tsconfig.base.json` ; `apps/web` garde son tsconfig Angular.
- Utiliser pnpm uniquement (pas npm ni yarn).
