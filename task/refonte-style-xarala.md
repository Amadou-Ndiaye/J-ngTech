# Refonte du frontend inspirée de Xarala.co

Demande du porteur de projet (22/11/2026) : un frontend très proche, dans sa structure et son
expérience, de https://www.xarala.co/ — sans copier logo, textes, images ni éléments de marque.

- Slogan : « Apprendre, progresser et réussir. »
- Publics : collégiens, lycéens, étudiants. Langue : français. Devise : FCFA.
- Palette : centralisée dans `apps/web/src/styles.scss` (variables `--jt-*`).

## Règles

- Chaque étape : explication → code → tests → vérification avec le porteur de projet → commit.
- Ne rien inventer : ni prix (seuls ceux fixés par le porteur de projet), ni témoignages, ni chiffres.
- Aucun témoignage inventé : la section de l’accueil n’apparaît qu’avec de vrais témoignages publiés depuis l’administration (accords obligatoires).

## Étapes

| #   | Contenu                                                                                                                                          | État                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| 1   | Identité visuelle (variables de couleur, logo, slogan) + menu : Accueil, Collège, Lycée, Université, Catalogue, À propos, Connexion, Inscription | fait (892d0a3)                                            |
| 2   | Accueil selon le cahier des charges (hero « Apprenez à votre rythme… », parcours, cours…)                                                        | fait (80bd1ea)                                            |
| 3   | Catalogue public : onglets Gratuit/Premium, filtres, recherche, pagination (nouvelle route API)                                                  | fait (e3f9001)                                            |
| 4   | Pages Collège / Lycée / Université                                                                                                               | fait (8996fdc)                                            |
| 5   | Fiche de cours publique : modules en accordéon, questions fréquentes                                                                             | fait (54a433d)                                            |
| 6   | À propos + contact                                                                                                                               | fait                                                      |
| 7   | Vidéos YouTube et PDF dans les leçons (admin : champ « Vidéo YouTube » + page « Documents PDF »)                                                 | fait                                                      |
| 8   | « Mes cours » : leçon à commencer/reprendre/continuer, avancement par matière, repères vidéo/PDF (voir `specs/proposition-suite-refonte.md`)     | fait                                                      |
| 9   | Page publique « Gratuit et Premium » : comparatif, formules (prix dans `core/offres.ts`, « bientôt disponible » tant que non fixé), WhatsApp     | fait                                                      |
| 10  | Page publique « Questions fréquentes » (/questions-frequentes), 10 questions de départ, administrable                                            | fait                                                      |
| 11  | Témoignages gérés dans l’administration (accord écrit, accord parental si mineur) ; faux exemples retirés de l’accueil                           | fait                                                      |
| 12  | Finitions : contrôle axe-core WCAG 2.1 AA de 38 pages (téléphone et ordinateur), clavier, poids des pages ; photos en attente                    | fait (photos provisoires le 23/11, voir `docs/photos.md`) |

Pages publiques : /cours (catalogue), /cours/:id (fiche), /college, /lycee, /universite, /a-propos
(contact par WhatsApp, rien n'est enregistré sur le site).
(`apps/web/src/app/core/navigation.ts`).

## En attente du porteur de projet

- La suite du cahier des charges n'a jamais été reçue : remplacée par `specs/proposition-suite-refonte.md` (validée le 22/11).
- Les photos : des photos libres (Unsplash) sont en place depuis le 23/11 ; à remplacer par les vôtres quand vous voulez (`docs/photos.md`).
- Le prix du Premium : fixé le 23/11 (collège 1 500 FCFA / mois ou 15 000 FCFA / an ; lycée et université 2 500 FCFA / mois ou 25 000 FCFA / an).
- Les vrais témoignages (avec accord, et accord parental pour un mineur) : à saisir dans Administration → Témoignages.
