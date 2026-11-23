# Analyse de Xarala.co (référence visuelle)

Analyse faite le 2026-11-23 dans Chrome, aux largeurs 390 px (téléphone), 820 px (tablette)
et 1440 px (ordinateur). Les captures sont dans `specs/references/xarala/`.

> Ces captures servent **uniquement de référence interne**. Elles ne doivent pas être
> publiées ni réutilisées dans le site. On ne reprend ni le logo, ni le nom, ni les textes,
> ni les images de Xarala : seulement des principes de mise en page et d'ergonomie.

## Pages examinées

| Page                    | Adresse                                                      | Accessible | Captures                              |
| ----------------------- | ------------------------------------------------------------ | ---------- | ------------------------------------- |
| Accueil                 | https://www.xarala.co/                                       | oui        | `accueil-*.jpg`                       |
| Catalogue des cours     | https://www.xarala.co/courses                                | oui        | `catalogue-*.jpg`                     |
| À propos                | https://www.xarala.co/about                                  | oui        | `a_propos-*.jpg`                      |
| Cours par catégorie     | https://www.xarala.co/courses-by-categories                  | oui        | `categories-*.jpg`                    |
| Présentation d'un cours | https://www.xarala.co/courses/nestjs-pour-debutants/overview | oui        | `fiche-cours-*.jpg`                   |
| Carte de cours (zoom)   | catalogue, au repos et au survol                             | oui        | `carte-repos.jpg`, `carte-survol.jpg` |

## Ce qui a été mesuré

**Typographie**

- Une seule police, Poppins : 16 px pour le texte, couleur #2c2c2c.
- Titre principal : 48 px, graisse 600, interligne serré (1), lettres légèrement resserrées (-1,2 px).
- Titre de carte : 16 px, graisse 600, coupé à 2 lignes.

**Couleurs**

- Une couleur d'accent forte (orange) pour les boutons principaux et les petites étiquettes.
- Un bleu nuit pour les bandeaux sombres.
- Un vert pour le prix « Gratuit ».
- Le reste est neutre : fond blanc ou beige très pâle, bordures gris clair.

**Cartes de cours (catalogue)**

- Coins très arrondis (24 px), bordure de 1 px gris clair, aucune ombre au repos.
- Image en pleine largeur, collée aux bords, en haut de la carte (environ 326 × 196, rapport 5:3). Badge « Gratuit » ou « Premium » posé sur l'image.
- Ordre du contenu :
  1. catégorie en petites capitales (11 px, espacée, couleur d'accent) ;
  2. titre ;
  3. ligne d'infos avec icônes (nombre de leçons · langue · niveau) ;
  4. trait fin ;
  5. prix en grand (20 px, vert) et une phrase d'explication ;
  6. lien d'action « Commencer → ».
- Au survol (transition de 0,2 s) :
  - la carte monte de 2 px ;
  - une ombre large et douce apparaît ;
  - la bordure prend la couleur d'accent ;
  - l'image grossit de 3 %.
- Grille : 4 colonnes de 328 px sur ordinateur, espacées de 16 px. Sur téléphone, **les cartes deviennent des lignes horizontales compactes**, avec une petite image à gauche et le texte à droite : une liste se parcourt plus vite qu'une pile de grandes cartes.

**Organisation des pages**

- **Accueil** :
  1. bandeau sombre : message fort, 2 boutons et une photo réelle ;
  2. grille de 6 formations ;
  3. « Cours gratuits » en liste compacte sur fond gris clair ;
  4. « Pourquoi nous » en 3 cartes ;
  5. témoignages vidéo ;
  6. offre entreprises ;
  7. appel « Vous hésitez ? » avec WhatsApp ;
  8. inscription à la lettre d'information ;
  9. vidéos gratuites ;
  10. pied de page en 4 colonnes.
- **Catalogue** :
  - bandeau clair : fil d'Ariane, titre, 2 boutons et 3 promesses courtes avec icône ;
  - interrupteur « Cours gratuits (38) | Cours premium (29) » ;
  - catégories en pastilles qui défilent horizontalement ;
  - recherche avec bouton ;
  - grille de cartes avec pagination numérotée et rappel « Cours 1 à 8 sur 38 » ;
  - appel vers les formations accompagnées.
- **Cours par catégorie** : liste des catégories dans une colonne à gauche, recherche et grille de cartes à droite.
- **Présentation d'un cours** :
  - en-tête : badges, titre, résumé, infos (leçons, langue, niveau), prix en grand, gros bouton « Commencer » et lien « Voir le programme » ;
  - à droite, une carte avec la vidéo de présentation et le formateur ;
  - onglets d'ancre : Programme · Avis · Questions fréquentes ;
  - programme en accordéon : modules numérotés 01, 02, avec le nombre de leçons ;
  - à droite, un encadré qui reste visible pendant le défilement, avec le prix et le bouton ;
  - formateur, avis, questions fréquentes, puis un bandeau final sombre qui reprend l'appel à l'action.
- **À propos** : histoire, vision et mission, partenaires, « pourquoi nous », réseaux sociaux, formulaire de contact.

**Comportement selon l'écran**

- Le menu passe en bouton « burger » sur téléphone.
- Les grilles passent de 4 colonnes à 2, puis à 1.
- Le bouton WhatsApp flottant reste visible.

## Comparaison avec JàngTech (captures du 2026-11-23)

| Point                                | Xarala                                    | JàngTech aujourd'hui                               | Suite                                 |
| ------------------------------------ | ----------------------------------------- | -------------------------------------------------- | ------------------------------------- |
| Image de la carte de cours           | pleine largeur, collée aux bords          | entourée d'une marge blanche (défaut de style)     | **corrigé**                           |
| Champ de recherche du catalogue      | grand champ arrondi                       | champ brut du navigateur (défaut de style)         | **corrigé**                           |
| Champ e-mail de l'inscription        | —                                         | même défaut                                        | **corrigé**                           |
| Survol de la carte                   | monte, ombre, bordure colorée, zoom image | monte et ombre                                     | **bordure et zoom ajoutés**           |
| Ligne d'infos de la carte            | icônes + texte sur une ligne              | pastilles « 2 chapitres · 3 leçons · 2 exercices » | à garder (lisible)                    |
| Prix ou accès dans la carte          | « Gratuit » en grand, en vert             | badge sur l'image + phrase                         | à garder (badge + phrase)             |
| Cartes sur téléphone                 | lignes compactes, image à gauche          | grandes cartes empilées                            | **fait** (lignes compactes)           |
| Accueil : cours gratuits             | section dédiée                            | absente                                            | **fait**                              |
| Accueil : cours populaires           | grille de formations                      | « Des cours pour votre classe » (3 cours)          | **fait** (selon les vrais apprenants) |
| Fiche de cours : appel fixe à droite | encadré qui reste visible                 | non                                                | à étudier                             |
| Photos réelles                       | oui                                       | illustrations (en attente de vraies photos)        | attente du porteur de projet          |

## Ce que JàngTech reprend (principes seulement)

1. **Image de couverture pleine largeur** et proportions identiques pour toutes les cartes.
2. **Hiérarchie de la carte** : catégorie en petites capitales, titre sur 2 lignes au plus, infos courtes, accès bien visible, une seule action claire.
3. **Survol discret** : légère montée, ombre douce, bordure colorée, petit zoom de l'image, et rien de tout cela si l'utilisateur a demandé moins d'animations.
4. **Sections de l'accueil séparées par l'alternance des fonds** (blanc / gris très pâle / bandeau sombre) plutôt que par des traits.
5. **Sur téléphone, des listes compactes** pour parcourir beaucoup de cours sans défiler sans fin.
6. **Fiche de cours orientée action** : accès et bouton visibles dès l'en-tête, programme en modules numérotés.

## Ce que JàngTech garde à sa façon

- Couleurs : vert profond, jaune et blanc (identité sénégalaise et scolaire) au lieu de l'orange et du bleu nuit.
- Public : élèves et étudiants, du collège à l'université. Le parcours (classe, série, filière) passe avant les « catégories ».
- Aucun prix, chiffre, avis ou témoignage inventé : seuls de vrais contenus s'affichent.
