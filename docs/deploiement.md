# Mise en ligne de JàngTech

Ce guide décrit les étapes pour mettre JàngTech en ligne. **L'hébergeur n'est pas encore choisi** : les commandes sont génériques (serveur Linux avec Nginx, PHP-FPM et MariaDB).

## 1. Ce qu'il faut

- Un serveur (VPS) Linux avec PHP 8.3+, Composer, MariaDB 10.4+ (ou MySQL 8), Nginx et Node 24 avec pnpm (seulement pour compiler le front).
- Un nom de domaine, par exemple `jangtech.sn`.
- **HTTPS obligatoire** (cahier des charges, 9.A). Un certificat Let's Encrypt gratuit, posé avec `certbot`, suffit.

Le front et l'API doivent être servis **sous le même domaine** : `/` pour Angular, `/api` et `/sanctum` pour Laravel. C'est le plus simple pour la connexion par cookie de session.

## 2. Base de données

```sql
CREATE DATABASE jangtech CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'jangtech'@'localhost' IDENTIFIED BY '<mot de passe long et aléatoire>';
GRANT ALL PRIVILEGES ON jangtech.* TO 'jangtech'@'localhost';
```

## 3. API Laravel

```bash
cd apps/api
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
```

Dans `.env`, changez au minimum :

```dotenv
APP_ENV=production
APP_DEBUG=false                 # jamais true en production : sinon les erreurs montrent des secrets
APP_URL=https://jangtech.sn
DB_PASSWORD=<mot de passe de la base>
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=true      # cookie envoyé uniquement en HTTPS
SANCTUM_STATEFUL_DOMAINS=jangtech.sn
LOG_LEVEL=warning
```

Ensuite :

```bash
php artisan migrate --force
php artisan db:seed --class=StructureSeeder --force   # cycles et niveaux uniquement
php artisan jangtech:creer-admin                       # premier compte administrateur
php artisan config:cache && php artisan route:cache
```

> **Ne lancez pas** `php artisan db:seed` tout court en production. Il crée les comptes de démonstration avec le mot de passe `motdepasse1`. Les parcours pilotes (`PiloteSeeder`) sont du contenu de **démonstration** : ne les ajoutez que si vous voulez les montrer.

Le dossier `storage/` et `bootstrap/cache/` doivent être modifiables par l'utilisateur du serveur web.

## 4. Front Angular

```bash
pnpm install
pnpm build          # résultat dans apps/web/dist/web/browser
```

Copiez le contenu de `apps/web/dist/web/browser` sur le serveur, par exemple dans `/var/www/jangtech/web`.

## 5. Nginx (exemple)

```nginx
server {
    listen 443 ssl http2;
    server_name jangtech.sn;
    # ssl_certificate ... (posés par certbot)

    add_header Strict-Transport-Security "max-age=31536000" always;

    root /var/www/jangtech/web;

    # API et cookie de session → Laravel
    location ~ ^/(api|sanctum)/ {
        root /var/www/jangtech/api/public;
        try_files $uri /index.php?$query_string;
    }
    location = /index.php {
        root /var/www/jangtech/api/public;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root/index.php;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    }

    # Application Angular : toute autre adresse renvoie index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 80;
    server_name jangtech.sn;
    return 301 https://$host$request_uri;
}
```

## 6. Sauvegardes (cahier des charges, 9.A)

Une sauvegarde quotidienne de la base, gardée hors du serveur :

```bash
# crontab : tous les jours à 3 h
0 3 * * * mysqldump --single-transaction jangtech | gzip > /sauvegardes/jangtech-$(date +\%F).sql.gz
```

Testez régulièrement une **restauration** : une sauvegarde jamais testée ne sert à rien.

## 7. Liste de contrôle avant le lancement public

- [ ] HTTPS actif, et `http://` redirige vers `https://`.
- [ ] `APP_DEBUG=false` et aucun secret dans le dépôt Git.
- [ ] Aucun compte de démonstration en production.
- [ ] Conditions d'utilisation et Politique de confidentialité relues par un professionnel.
- [ ] Obligations de déclaration auprès de la CDP vérifiées.
- [ ] Contenus relus par des enseignants. Seuls les contenus avec une source vérifiable sont passés en « validé ».
- [ ] Prix et moyens de paiement du Premium décidés (le Premium est activé à la main par l'administrateur pour l'instant).
- [ ] Sauvegardes automatiques en place et restauration testée.
