# Refonte du frontend inspirée de Xarala.co

Demande du porteur de projet (22/11/2026) : un frontend très proche, dans sa structure et son
expérience, de https://www.xarala.co/ — sans copier logo, textes, images ni éléments de marque.

- Slogan : « Apprendre, progresser et réussir. »
- Publics : collégiens, lycéens, étudiants. Langue : français. Devise : FCFA.
- Palette : centralisée dans `apps/web/src/styles.scss` (variables `--jt-*`).

## Règles

- Chaque étape : explication → code → tests → vérification avec le porteur de projet → commit.
- Ne rien inventer : ni prix (le prix du Premium n'est pas fixé), ni témoignages, ni chiffres.
- Les témoignages provisoires restent marqués « Exemple à remplacer ».

## Étapes

| #   | Contenu                                                                                                                                          | État                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------- |
| 1   | Identité visuelle (variables de couleur, logo, slogan) + menu : Accueil, Collège, Lycée, Université, Catalogue, À propos, Connexion, Inscription | fait (commit 892d0a3) |
| 2   | Accueil selon le cahier des charges (hero « Apprenez à votre rythme… », parcours, cours…)                                                        | en cours              |
| 3   | Catalogue public : onglets Gratuit/Premium, filtres, recherche, pagination (nouvelle route API)                                                  | à faire               |
| 4   | Pages Collège / Lycée / Université                                                                                                               | à faire               |
| 5   | Fiche de cours publique : modules en accordéon, questions fréquentes                                                                             | à faire               |
| 6   | À propos + contact                                                                                                                               | à faire               |

Catalogue public : /cours (filtres dans l'adresse). En attendant les étapes 4 à 6, Collège, Lycée et Université mènent au catalogue filtré, et À propos à une section de l'accueil
(`apps/web/src/app/core/navigation.ts`).

## En attente du porteur de projet

- La suite du cahier des charges (le texte reçu s'arrête à « D. Présentation des cours »).
- Les photos : à copier dans `apps/web/public/images/` (non trouvées le 22/11).
- Le prix du Premium en FCFA.
- Les vrais témoignages (avec accord, et accord parental pour un mineur).
