#!/usr/bin/env bash
# Sauvegarde de JàngTech (cahier des charges, 9.A) : base de données + fichiers (PDF et images).
#
# À lancer chaque jour par cron, avec l'utilisateur qui possède les sauvegardes :
#   0 3 * * * /var/www/jangtech/tools/serveur/sauvegarder.sh >> /var/log/jangtech-sauvegarde.log 2>&1
#
# Le mot de passe de la base n'est jamais écrit ici : il est lu dans ~/.my.cnf
# (fichier lisible seulement par son propriétaire, voir docs/deploiement.md).
#
# Réglages possibles (variables d'environnement) :
#   BASE          nom de la base                       (défaut : jangtech)
#   DOSSIER_API   dossier de l'API Laravel             (défaut : /var/www/jangtech/api)
#   DESTINATION   dossier des sauvegardes              (défaut : /sauvegardes/jangtech)
#   GARDER_JOURS  sauvegardes gardées, en jours        (défaut : 14)
#   OPTIONS_MYSQL fichier d'accès à la base            (défaut : ~/.my.cnf)

set -euo pipefail

BASE="${BASE:-jangtech}"
DOSSIER_API="${DOSSIER_API:-/var/www/jangtech/api}"
DESTINATION="${DESTINATION:-/sauvegardes/jangtech}"
GARDER_JOURS="${GARDER_JOURS:-14}"
OPTIONS_MYSQL="${OPTIONS_MYSQL:-$HOME/.my.cnf}"

horodatage="$(date +%F-%H%M)"
umask 077 # sauvegardes lisibles seulement par leur propriétaire : elles contiennent des données personnelles
mkdir -p "$DESTINATION"

# En cas d'erreur, aucun fichier incomplet ne reste : il ressemblerait à une bonne sauvegarde.
trap 'rm -f "$DESTINATION"/*.partiel' EXIT

# 1. Base de données (fichier temporaire « .partiel », renommé seulement si tout a réussi).
fichier_base="$DESTINATION/base-$horodatage.sql.gz"
mysqldump --defaults-extra-file="$OPTIONS_MYSQL" --single-transaction --default-character-set=utf8mb4 "$BASE" | gzip > "$fichier_base.partiel"
mv "$fichier_base.partiel" "$fichier_base"

# 2. Fichiers envoyés depuis l'administration (PDF des leçons et des sujets, images) : storage/app/private.
fichier_pdf="$DESTINATION/pdf-$horodatage.tar.gz"
tar -czf "$fichier_pdf.partiel" -C "$DOSSIER_API/storage/app" private
mv "$fichier_pdf.partiel" "$fichier_pdf"

# 3. Effacer les sauvegardes trop anciennes.
find "$DESTINATION" -maxdepth 1 -type f \( -name 'base-*.sql.gz' -o -name 'pdf-*.tar.gz' \) \
  -mtime +"$GARDER_JOURS" -delete

echo "$(date '+%F %T') sauvegarde faite : $(basename "$fichier_base"), $(basename "$fichier_pdf")"
