# JàngTech (dépôt Minka-Tech)

Plateforme éducative pour les collégiens, lycéens et étudiants du Sénégal.
Monorepo : front Angular 21 + API Laravel 13 + MariaDB/MySQL.

Le cahier des charges est dans [`specs/cahier-des-charges.md`](specs/cahier-des-charges.md).

## Structure

| Dossier     | Rôle                                              |
| ----------- | ------------------------------------------------- |
| `apps/web`  | Front-end Angular 21 (géré par pnpm)              |
| `apps/api`  | API Laravel 13 (géré par Composer, exclu de pnpm) |
| `packages/` | Bibliothèques partagées côté front                |
| `specs/`    | Spécifications fonctionnelles et techniques       |
| `task/`     | Tâches et suivi de travail                        |
| `tools/`    | Scripts et outils internes                        |

## Prérequis

- Node 24 et pnpm.
- PHP 8.3+ et Composer.
- XAMPP (MariaDB) : démarrer le service **MySQL** dans le XAMPP Control Panel.

## Démarrage

```bash
pnpm install                  # dépendances front + hooks git
cd apps/api && composer install && cd ../..   # dépendances de l'API
```

Puis, dans deux terminaux :

```bash
# Terminal 1 : API sur http://127.0.0.1:8000
cd apps/api
php artisan serve

# Terminal 2 : front sur http://localhost:4200 (les appels /api sont relayés vers Laravel)
cd apps/web
pnpm start
```

Configuration de l'API : voir [`apps/api/README.md`](apps/api/README.md).

## Commandes

- `pnpm lint` : analyse le code TypeScript (oxlint)
- `pnpm format` : formate le code (oxfmt)
- `pnpm test` : tests du front (Angular + vitest)
- `pnpm test:api` : tests de l'API (PHPUnit)
- `pnpm build` : compile le front
- `pnpm typecheck` : vérifie les types
- `pnpm --filter @minka/web ng generate component nom` : crée un composant Angular
