# JàngTech — API (Laravel 13)

API REST de JàngTech, consommée par le front Angular (`apps/web`).

## Prérequis

- PHP 8.3 ou plus récent, avec Composer.
- MariaDB ou MySQL (en local : XAMPP, service **MySQL** démarré).
- Deux bases : `jangtech` (développement) et `jangtech_test` (tests automatiques).

## Installation

```bash
cd apps/api
composer install
cp .env.example .env        # puis renseigner DB_PASSWORD
php artisan key:generate
php artisan migrate
```

## Commandes

- `php artisan serve` : lance l'API sur http://127.0.0.1:8000
- `php artisan test` : lance les tests (base `jangtech_test`)
- `vendor/bin/pint` : formate le code PHP

## Routes

| Méthode | Route                  | Accès     | Rôle                                              |
| ------- | ---------------------- | --------- | ------------------------------------------------- |
| GET     | `/api/health`          | Tous      | Vérifie que l'API et la base de données répondent |
| GET     | `/sanctum/csrf-cookie` | Tous      | Pose le cookie anti-CSRF avant un envoi           |
| POST    | `/api/inscription`     | Visiteur  | Crée un compte apprenant et le connecte           |
| POST    | `/api/connexion`       | Visiteur  | Connexion (5 tentatives par minute)               |
| POST    | `/api/deconnexion`     | Connecté  | Déconnexion                                       |
| GET     | `/api/moi`             | Connecté  | Informations de l'apprenant connecté              |
| DELETE  | `/api/moi`             | Connecté  | Supprime le compte (mot de passe requis)          |

L'authentification utilise une session par cookie sécurisé (Laravel Sanctum, mode SPA).
Le front doit appeler `/sanctum/csrf-cookie` puis renvoyer l'en-tête `X-XSRF-TOKEN`.

Comptes de démonstration (`php artisan migrate:fresh --seed`) : `770000001` (majeur) et
`770000002` (mineur), mot de passe `motdepasse1`.
