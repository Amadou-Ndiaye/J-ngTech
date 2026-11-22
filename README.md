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

### Données de démonstration

```bash
cd apps/api
php artisan migrate
php artisan db:seed                 # cycles, niveaux, parcours pilotes et comptes de démo
php artisan jangtech:creer-admin    # compte administrateur
```

Comptes de démonstration (mot de passe `motdepasse1`, **développement local uniquement**) :

| Téléphone    | Apprenant       | Parcours                          |
| ------------ | --------------- | --------------------------------- |
| 77 000 00 02 | Moussa (mineur) | 3e · Mathématiques                |
| 77 000 00 03 | Fatou           | Terminale S2 · Mathématiques      |
| 77 000 00 01 | Awa             | Licence 1 · S1 · Algèbre linéaire |

Les contenus pilotes sont marqués « démonstration » : voir [`specs/parcours-pilotes.md`](specs/parcours-pilotes.md).

## Fonctionnalités du MVP

- Inscription par téléphone (accord parental pour les mineurs), connexion, suppression du compte.
- Parcours de l'apprenant (moyen, secondaire, supérieur LMD) et catalogue de ses matières.
- Leçons avec formules mathématiques (KaTeX), statut démonstration / relecture / validé.
- Quiz corrigés par l'API, score, maîtrise par chapitre et recommandations expliquées.
- Gratuit / Premium : premières leçons et exercices gratuits, Premium activé par l'administrateur.
- Administration : structure scolaire, contenus, questions, utilisateurs, Premium, réglages, statistiques.

Mise en ligne : voir [`docs/deploiement.md`](docs/deploiement.md).

## Commandes

- `pnpm lint` : analyse le code TypeScript (oxlint)
- `pnpm format` : formate le code (oxfmt)
- `pnpm test` : tests du front (Angular + vitest)
- `pnpm test:api` : tests de l'API (PHPUnit)
- `pnpm build` : compile le front
- `pnpm typecheck` : vérifie les types
- `pnpm --filter @minka/web ng generate component nom` : crée un composant Angular
