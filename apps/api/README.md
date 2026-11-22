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

| Méthode | Route         | Rôle                                              |
| ------- | ------------- | ------------------------------------------------- |
| GET     | `/api/health` | Vérifie que l'API et la base de données répondent |
