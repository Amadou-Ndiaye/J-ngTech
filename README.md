# Minka-Tech

Monorepo pnpm avec une application Angular 21 (`apps/web`).

## Structure

| Dossier     | Rôle                                        |
| ----------- | ------------------------------------------- |
| `apps/`     | Applications : `web` (Angular 21)           |
| `packages/` | Bibliothèques partagées entre les apps      |
| `specs/`    | Spécifications fonctionnelles et techniques |
| `task/`     | Tâches et suivi de travail                  |
| `tools/`    | Scripts et outils internes                  |

## Démarrage

```bash
pnpm install          # installe les dépendances et les hooks git
docker compose up -d  # lance PostgreSQL
pnpm dev              # lance l'app Angular sur http://localhost:4200
```

## Commandes

- `pnpm lint` : analyse le code (oxlint)
- `pnpm format` : formate le code (oxfmt)
- `pnpm test` : lance les tests (Angular + vitest)
- `pnpm build` : compile les apps
- `pnpm --filter @minka/web ng generate component nom` : crée un composant Angular
- `pnpm typecheck` : vérifie les types
