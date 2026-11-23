# Mise en ligne de JàngTech

Ce guide décrit les étapes pour mettre JàngTech en ligne. **L'hébergeur n'est pas encore choisi** : les commandes sont génériques (serveur Linux avec Nginx, PHP-FPM et MariaDB).

Ce qui a été vérifié sur un ordinateur de développement (23/11/2026) :

- la version de production du site se construit (98 kB transférés au premier chargement) et fonctionne derrière un serveur qui imite la configuration Nginx ci-dessous (18 pages, liens directs, connexion) ;
- `php artisan config:cache` et `route:cache` fonctionnent ;
- le script de sauvegarde produit une sauvegarde complète, et une restauration d'essai redonne les mêmes données ;
- la commande `jangtech:verifier-production` signale bien les réglages de développement.

Ce qui n'a **pas** pu être vérifié ici, faute de serveur : HTTPS, Nginx réel, cron.

## 1. Ce qu'il faut

- Un serveur (VPS) Linux avec :
  - PHP 8.3+ et ses extensions `pdo_mysql`, `mbstring`, `openssl`, `fileinfo` (contrôle des PDF), `xml`, `ctype`, `tokenizer`, `curl` ;
  - Composer, MariaDB 10.4+ (ou MySQL 8), Nginx ;
  - Node 24 avec pnpm, seulement pour construire le front (cela peut aussi se faire sur un autre ordinateur).
- Un nom de domaine, par exemple `jangtech.sn`.
- **HTTPS obligatoire** (cahier des charges, 9.A). Un certificat Let's Encrypt gratuit, posé avec `certbot`, suffit.
- Un endroit **hors du serveur** pour garder les sauvegardes (autre serveur, stockage en ligne).

Le front et l'API doivent être servis **sous le même domaine** : `/` pour Angular, `/api` et `/sanctum` pour Laravel. C'est le plus simple pour la connexion par cookie de session.

Organisation conseillée sur le serveur (les exemples de ce guide l'utilisent) :

- `/var/www/jangtech/api` : le dossier `apps/api` du dépôt ;
- `/var/www/jangtech/web` : le front construit ;
- `/var/www/jangtech/tools/serveur` : le dossier `tools/serveur` du dépôt (script de sauvegarde).

## 2. Base de données

```sql
CREATE DATABASE jangtech CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'jangtech'@'localhost' IDENTIFIED BY '<mot de passe long et aléatoire>';
GRANT ALL PRIVILEGES ON jangtech.* TO 'jangtech'@'localhost';
```

## 3. API Laravel

Copiez le dossier `apps/api` du dépôt dans `/var/www/jangtech/api`, puis :

```bash
cd /var/www/jangtech/api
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
LOG_CHANNEL=daily               # un fichier de journal par jour…
LOG_DAILY_DAYS=14               # …gardé 14 jours
LOG_LEVEL=warning
```

Ensuite :

```bash
php artisan migrate --force
php artisan db:seed --class=StructureSeeder --force   # cycles et niveaux uniquement
php artisan jangtech:creer-admin                       # premier compte administrateur
php artisan optimize                                   # met en cache configuration et routes
```

> **Ne lancez pas** `php artisan db:seed` tout court en production. Il crée les comptes de démonstration avec le mot de passe `motdepasse1`. Les parcours pilotes (`PiloteSeeder`) sont du contenu de **démonstration** : ne les ajoutez que si vous voulez les montrer.

Droits : l'utilisateur du serveur web (souvent `www-data`) doit pouvoir écrire dans `storage/` et `bootstrap/cache/`. Les PDF et les images envoyés depuis l'administration sont rangés dans `storage/app/private` : ce dossier n'est **jamais** servi directement, l'API vérifie les droits (Premium) avant d'envoyer un fichier.

Taille des envois : un PDF peut faire jusqu'à 10 Mo, et un sujet d'examen peut en envoyer deux (énoncé et corrigé). Dans `php.ini` (PHP-FPM) :

```ini
upload_max_filesize = 12M
post_max_size = 25M
```

## 4. Front Angular

```bash
pnpm install
pnpm --filter @minka/web build     # résultat dans apps/web/dist/web/browser
```

Copiez le **contenu** de `apps/web/dist/web/browser` dans `/var/www/jangtech/web`.

## 5. Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name jangtech.sn;
    # ssl_certificate ... (posés par certbot)

    # Sécurité, valable pour tout le site (l'API ajoute aussi les siens).
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Deux PDF de 10 Mo au plus (sujet d'examen) : voir aussi php.ini.
    client_max_body_size 25m;

    root /var/www/jangtech/web;

    # Jamais de fichiers cachés (.env, .git…).
    location ~ /\. { deny all; }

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

    # Fichiers du front : leur nom change à chaque version, on peut les garder longtemps.
    location ~* \.(js|css|woff2|svg|png|ico|webmanifest)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        add_header Strict-Transport-Security "max-age=31536000" always;
        try_files $uri =404;
    }

    # Application Angular : toute autre adresse renvoie index.html, jamais gardé en cache
    # (sinon les visiteurs ne verraient pas la nouvelle version après une mise à jour).
    location / {
        add_header Cache-Control "no-cache";
        add_header Strict-Transport-Security "max-age=31536000" always;
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
}

server {
    listen 80;
    server_name jangtech.sn;
    return 301 https://$host$request_uri;
}
```

Note : dans Nginx, un `add_header` placé dans un bloc `location` remplace ceux du bloc `server`. C'est pourquoi l'en-tête HSTS est répété.

## 6. Vérification avant d'ouvrir au public

Sur le serveur :

```bash
cd /var/www/jangtech/api
php artisan jangtech:verifier-production
```

La commande ne modifie rien. Elle affiche chaque point, **OK** ou **À CORRIGER** avec la marche à suivre : mode production, débogage coupé, HTTPS, cookie sécurisé, session chiffrée, domaine autorisé pour la connexion, base joignable et à jour, structure scolaire présente, compte administrateur, **aucun compte de démonstration**, dossier des PDF modifiable. Elle se termine en erreur s'il reste un point à corriger.

Ensuite, dans un navigateur :

- `http://jangtech.sn` redirige vers `https://jangtech.sn` ;
- `https://jangtech.sn/api/health` répond `"status":"ok"` ;
- inscription, connexion, ouverture d'une leçon et d'un PDF fonctionnent ;
- en administration, envoi d'un PDF de quelques Mo réussi.

## 7. Sauvegardes (cahier des charges, 9.A)

Le script `tools/serveur/sauvegarder.sh` sauvegarde **la base et les fichiers envoyés depuis l'administration** (PDF et images des leçons). Il garde 14 jours de sauvegardes, ne laisse jamais de fichier incomplet en cas d'erreur, et crée des fichiers lisibles seulement par leur propriétaire (ils contiennent des données personnelles).

1. Accès à la base, sans mot de passe dans le script : créez `~/.my.cnf` pour l'utilisateur qui fait les sauvegardes, puis `chmod 600 ~/.my.cnf`.

   ```ini
   [client]
   user=jangtech
   password=<mot de passe de la base>
   ```

2. Planification (crontab de cet utilisateur), tous les jours à 3 h :

   ```cron
   0 3 * * * /var/www/jangtech/tools/serveur/sauvegarder.sh >> /var/log/jangtech-sauvegarde.log 2>&1
   ```

   Réglages possibles : `DESTINATION` (défaut `/sauvegardes/jangtech`), `DOSSIER_API`, `GARDER_JOURS`, `BASE`.

3. Copie **hors du serveur** : une sauvegarde gardée seulement sur le serveur disparaît avec lui. La méthode dépend de l'hébergeur choisi (`rsync` vers un autre serveur, stockage en ligne…).

**Restaurer** (à essayer régulièrement, sur une base de test) :

```bash
mysql -e "CREATE DATABASE jangtech_essai CHARACTER SET utf8mb4"
gunzip -c /sauvegardes/jangtech/base-AAAA-MM-JJ-HHMM.sql.gz | mysql jangtech_essai
tar -xzf /sauvegardes/jangtech/pdf-AAAA-MM-JJ-HHMM.tar.gz -C /tmp/essai-pdf   # contrôle des PDF
```

Une sauvegarde jamais restaurée n'est pas une sauvegarde.

## 8. Mettre à jour le site

```bash
cd /var/www/jangtech/api
php artisan down                       # page « maintenance » pendant la mise à jour
# … copier la nouvelle version de apps/api …
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize
php artisan up
```

Puis construire le front et remplacer le contenu de `/var/www/jangtech/web`. Faites une sauvegarde juste avant toute mise à jour qui touche la base.

## 9. Liste de contrôle avant le lancement public

Technique (vérifié par `jangtech:verifier-production` et le point 6) :

- [ ] HTTPS actif, et `http://` redirige vers `https://`.
- [ ] `php artisan jangtech:verifier-production` : tout est OK.
- [ ] Aucun secret dans le dépôt Git (le fichier `.env` n'est jamais enregistré).
- [ ] Sauvegardes automatiques en place, copiées hors du serveur, et restauration testée.

À décider ou faire par le porteur de projet :

- [ ] Hébergeur et nom de domaine choisis.
- [ ] Conditions d'utilisation et Politique de confidentialité relues par un professionnel. La Politique de confidentialité liste trois points « à préciser avant le lancement » : durée de conservation des informations d'abonnement, lieu d'hébergement des données, coordonnées du responsable des données.
- [ ] Obligations de déclaration auprès de la CDP vérifiées.
- [ ] Contenus relus par des enseignants. Seuls les contenus avec une source vérifiable sont passés en « validé ».
- [x] Prix du Premium fixés (23/11/2026) : collège 1 500 FCFA / mois ou 15 000 FCFA / an ; lycée et université 2 500 FCFA / mois ou 25 000 FCFA / an (`apps/web/src/app/core/offres.ts`).
- [ ] Numéro de paiement mobile money décidé (le Premium est activé à la main par l'administrateur pour l'instant).
