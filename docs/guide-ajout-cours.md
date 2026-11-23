# Guide : ajouter un vrai cours dans JàngTech

Tout se fait dans l'**espace administrateur**, sans toucher au code.

## Avant de commencer

1. Lancer le site, puis ouvrir http://localhost:4200 (ou l'adresse du site en ligne).
2. Se connecter avec le **compte administrateur**.
3. On arrive sur le **Tableau de bord** : la barre vert foncé en haut donne accès à tous les menus.

## Les étapes, dans l'ordre

Un cours se construit comme une pyramide :
**matière → programme → chapitres → leçons → exercices → questions**.

### Étape 1 — La matière

Menu **Matières** → ajouter la matière si elle n'existe pas encore (ex. « Français », « SVT »).

### Étape 2 — Le programme

Menu **Programme** → **Ajouter**. Le programme relie une matière à une classe :

- **Niveau** : la classe (ex. « 4e (Enseignement moyen) ») ;
- **Matière** : celle de l'étape 1 ;
- **Série** : seulement au lycée, si la matière dépend de la série (S1, S2, L…). Sinon, laisser vide ;
- **Filière et semestre** : seulement à l'université.

### Étape 3 — Les chapitres

Menu **Chapitres** → **Ajouter** :

- choisir la **ligne du programme** (ex. « 4e · Français ») ;
- donner un **titre**, un **ordre** (1, 2, 3…) et un petit **résumé**.

### Étape 4 — Les leçons

Menu **Leçons** → **Ajouter** :

- choisir le **chapitre**, donner un **titre** et un **ordre** ;
- écrire le **contenu** dans la grande zone de texte, avec ces codes simples :

| On écrit          | Résultat                  |
| ----------------- | ------------------------- |
| `## Titre`        | un titre                  |
| `### Sous-titre`  | un sous-titre             |
| `- élément`       | une liste à puces         |
| `1. élément`      | une liste numérotée       |
| `> À retenir : …` | un encadré                |
| `**mot**`         | **gras**                  |
| `*mot*`           | _italique_                |
| `$x^2 + 1$`       | une formule dans le texte |
| `$$\frac{a}{b}$$` | une formule centrée       |

Une **ligne vide** sépare deux paragraphes.

Exemple de contenu :

```text
## Qu'est-ce qu'une équation ?

Une équation est une égalité qui contient une inconnue, souvent notée $x$.

> À retenir : résoudre une équation, c'est trouver toutes les valeurs de $x$ qui rendent l'égalité vraie.

### Exemple

- $2x + 3 = 7$
- donc $2x = 4$
- donc $x = 2$
```

#### Ajouter une vidéo (facultatif)

1. Mettre la vidéo sur YouTube, en **Publique** ou **Non répertoriée** (une vidéo « Privée » ne pourra pas être lue).
2. Copier son lien (bouton **Partager** sur YouTube).
3. Dans la leçon, le coller dans le champ **Vidéo YouTube**.

L'élève voit un bouton **▶ Regarder la vidéo** : la vidéo ne se charge que s'il appuie dessus, pour ne pas consommer ses données mobiles.

#### Ajouter un PDF (facultatif)

Menu **Documents PDF** → **Ajouter** : choisir la **leçon**, donner un **titre** (ex. « Fiche de révision », « Corrigé »), un **ordre**, puis choisir le **fichier PDF** (10 Mo au maximum ; compressez-le s'il est plus lourd).

L'élève peut **ouvrir** le PDF ou le **télécharger** pour réviser sans connexion. Un PDF est gratuit ou Premium **comme sa leçon**. Une leçon qui a encore des PDF ne peut pas être supprimée : supprimez d'abord ses PDF.

#### Ajouter un schéma ou une image (facultatif)

Pour la géométrie ou les sciences, quand une figure est indispensable.

1. Menu **Images** → **Ajouter** : choisir la **leçon**, écrire une **description** (obligatoire : elle est lue aux élèves qui ne voient pas l'image, ex. « Triangle ABC rectangle en A, AB = 3 cm, AC = 4 cm »), une **légende** si besoin (ex. « Figure 1 »), puis choisir l'**image**.
2. Formats acceptés : JPG, PNG ou WebP, **300 Ko au maximum** et 2000 pixels de côté au maximum. Pour un schéma, le PNG est le plus net et le plus léger.
3. La liste affiche le **code** de l'image, par exemple `[[image 12]]`. Collez-le **seul sur une ligne** du texte de la leçon, à l'endroit où l'image doit apparaître :

```text
Observez la figure ci-dessous.

[[image 12]]

Le côté [BC] est l'hypoténuse.
```

Une image dont le code n'est pas dans le texte s'affiche à la fin de la leçon. Une image est gratuite ou Premium **comme sa leçon**. Une leçon qui a encore des images ne peut pas être supprimée : supprimez d'abord ses images.

### Étape 5 — Les exercices et leurs questions

1. Menu **Exercices** → **Ajouter** : choisir le chapitre, donner un titre (ex. « Quiz : les accords »).
2. Menu **Questions** → **Ajouter**, pour chaque question :
   - l'**énoncé** ;
   - les **choix possibles**, **un par ligne** (de 2 à 6) ;
   - le **numéro de la bonne réponse** : 1 pour la première ligne, 2 pour la deuxième… ;
   - le **corrigé détaillé** (visible seulement par les abonnés Premium).

Un exercice **sans question** n'apparaît pas aux élèves.

## Les 3 cases importantes de chaque leçon et exercice

| Champ                  | À quoi il sert                                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Statut**             | « Démonstration », « En relecture » ou « Validé ». Mettre « Validé » **seulement après relecture par un enseignant**, avec une **source** (manuel, programme, page). |
| **Réservé au Premium** | À cocher si ce contenu est payant. Sinon il reste gratuit, dans la limite fixée dans **Réglages** (leçons et exercices gratuits par chapitre).                       |
| **Publié**             | Tant que cette case n'est pas cochée, **les élèves ne voient rien**. La cocher quand le contenu est prêt.                                                            |

Rappel du cahier des charges : ne jamais présenter un cours comme conforme à un programme
officiel sans référence vérifiable et sans validation pédagogique.

## Vérifier le résultat

Dès qu'une leçon est **publiée**, le cours apparaît tout seul :

- dans le **Catalogue** (`/cours`) ;
- sur la page de son **parcours** (`/college`, `/lycee` ou `/universite`) ;
- sur sa **fiche** (`/cours/<numéro>`), avec le programme en accordéon.

## Conseils

- Commencer par **une seule matière d'une seule classe** (ex. Maths 3e en entier) plutôt qu'un peu de tout.
- Pour chaque chapitre, prévoir **au moins 2 leçons et 1 exercice de 5 questions**.
- **Faire relire** par un enseignant avant de mettre le statut « Validé ».
