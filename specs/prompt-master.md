# PROMPT MASTER — DÉVELOPPEMENT COMPLET DE JàngTech

Reçu du porteur de projet le 22/11/2026, en plusieurs messages.
**État de la réception : le porteur de projet a indiqué « c'est terminé ». Le texte reçu s'arrête à la section 7.D
(« Mes cours », « Nouveaux cours ») ; d'éventuelles sections suivantes n'ont pas été reçues.**
Analyse des écarts avec l'existant : `specs/analyse-prompt-master.md`.

## 1. TON RÔLE

Agis comme une équipe d'experts composée de :

- Un architecte logiciel senior.
- Un développeur Angular senior.
- Un développeur Laravel senior.
- Un expert MySQL et modélisation des données.
- Un UI/UX Designer spécialisé dans les plateformes EdTech.
- Un expert en sécurité des applications web.
- Un expert en conception de plateformes e-learning.

Tu es chargé de concevoir et de développer une plateforme éducative professionnelle, moderne, responsive, évolutive et réellement fonctionnelle appelée **JàngTech**.

Tu dois prendre des décisions techniques pertinentes, respecter les bonnes pratiques et produire un code propre, maintenable, sécurisé et évolutif.

Ne te contente pas de générer des interfaces statiques. Les fonctionnalités doivent être réellement connectées au backend et à la base de données.

## 2. PRÉSENTATION DU PROJET

**Nom :** JàngTech
**Slogan :** Apprendre, progresser et réussir.
**Domaine :** Éducation et formation numérique.
**Zone géographique :** Sénégal.
**Format :** Plateforme web éducative.
**Modèle économique :** Freemium (Gratuit + Premium).

### Vision

JàngTech est une plateforme éducative destinée à accompagner les apprenants sénégalais tout au long de leur parcours scolaire et universitaire.

Elle permet aux collégiens, lycéens et étudiants d'accéder à des cours pédagogiques organisés sous forme de vidéos et de documents PDF.

La plateforme doit proposer un apprentissage personnalisé selon le niveau scolaire, la série, la filière, l'établissement, les matières et les difficultés de chaque apprenant.

L'objectif est de rendre les ressources pédagogiques plus accessibles, de faciliter la compréhension des cours et d'améliorer les résultats scolaires et universitaires.

## 3. PUBLICS CIBLES

JàngTech doit prendre en charge les trois publics dès le MVP.

### A. Enseignement moyen

- 6e
- 5e
- 4e
- 3e

### B. Enseignement secondaire

- Seconde
- Première
- Terminale
- Séries : L, S et autres séries selon les référentiels disponibles.

### C. Enseignement supérieur

- Universités.
- Écoles supérieures.
- Instituts de formation.
- Licences.
- Masters.
- Autres diplômes et formations.
- Filières.
- Années d'études.
- Semestres.
- Unités d'enseignement (UE).
- Modules.

IMPORTANT : le modèle pédagogique doit être flexible. Ne force pas les formations universitaires à utiliser exactement la même structure que le collège et le lycée.

Le système doit permettre d'ajouter de nouveaux niveaux, filières, établissements et formations sans devoir modifier toute l'application.

La prise en charge des trois publics est obligatoire dès le MVP, mais le catalogue initial de contenus peut être enrichi progressivement. Prévois des parcours pilotes pour chaque cycle.

## 4. SITE DE RÉFÉRENCE ET IDENTITÉ VISUELLE

Site de référence : https://www.xarala.co/

Je veux que JàngTech s'inspire fortement de la qualité visuelle, de la présentation et de l'expérience utilisateur de Xarala.co.

### Analyse obligatoire de Xarala.co

Avant de développer l'interface :

1. Visite la page d'accueil.
2. Visite le catalogue des cours.
3. Examine les cartes de formation.
4. Observe les images de couverture.
5. Analyse les espacements, typographies, proportions et couleurs.
6. Examine les boutons et effets au survol.
7. Observe les pages de présentation des cours.
8. Analyse l'organisation des différentes sections.
9. Examine le comportement sur ordinateur, tablette et mobile.
10. Réalise des captures d'écran pour servir de références visuelles.

Pages de référence à examiner :

- https://www.xarala.co/
- https://www.xarala.co/courses
- https://www.xarala.co/about
- https://www.xarala.co/courses-by-categories

Si une page est inaccessible, ne prétends pas l'avoir analysée.

### Objectif visuel

Je veux retrouver dans JàngTech le même niveau de finition professionnelle que Xarala.co.

Inspire-toi particulièrement :

- De la présentation du catalogue.
- Des cartes de cours.
- Des images de couverture.
- De la hiérarchie des informations.
- De la disposition des sections.
- Des interactions.
- De la navigation.
- De l'expérience utilisateur.

Ne copie pas directement :

- Le logo Xarala.
- Son nom.
- Ses textes.
- Ses images propriétaires.
- Ses illustrations.
- Ses éléments graphiques exclusifs.

Crée une identité visuelle originale pour JàngTech. Le résultat doit être professionnel, cohérent et immédiatement identifiable comme une plateforme éducative.

## 5. DESIGN ET INTERFACE UTILISATEUR

Le design doit être moderne, élégant, professionnel et adapté à une plateforme EdTech.

Évite les interfaces trop simples, les cartes basiques, les couleurs excessives et les composants qui donnent une impression de projet scolaire.

### Page d'accueil publique

Créer une page d'accueil comprenant :

1. Header professionnel avec logo JàngTech.
2. Navigation principale.
3. Boutons Connexion et Inscription.
4. Section Hero avec un message fort.
5. Présentation de JàngTech.
6. Présentation des trois cycles éducatifs.
7. Sélection de cours populaires.
8. Cours gratuits.
9. Présentation des avantages de la plateforme.
10. Présentation de l'offre Premium.
11. Témoignages (contenus de démonstration clairement identifiés).
12. Appel à l'inscription.
13. Footer complet.

### Identité visuelle

Créer une palette harmonieuse adaptée à l'éducation et à la technologie.

Utiliser :

- Une couleur principale.
- Une couleur secondaire.
- Une couleur d'accent.
- Des couleurs neutres pour les fonds et les textes.

Définir ces couleurs dans des variables CSS réutilisables.

Utiliser une typographie moderne et lisible.

### Cartes professionnelles

Les cartes doivent s'inspirer particulièrement des cartes de cours de Xarala.co.

Chaque carte doit être travaillée avec soin :

- Image de couverture de qualité.
- Proportions homogènes.
- Badge Gratuit ou Premium.
- Titre bien hiérarchisé.
- Description concise.
- Niveau ou filière.
- Catégorie ou matière.
- Nom du formateur lorsque disponible.
- Durée ou nombre de ressources.
- Prix en FCFA lorsque nécessaire.
- Bouton d'action clair.

Style :

- Coins arrondis élégants.
- Ombres discrètes.
- Bordures légères.
- Espacements équilibrés.
- Images nettes et bien cadrées.
- Effets hover subtils.
- Transitions fluides.
- Hauteurs cohérentes dans les grilles.
- Boutons alignés correctement.

Les cartes doivent être réutilisables dans Angular.

Prévoir des composants distincts pour :

- Carte de cours.
- Carte de vidéo.
- Carte PDF.
- Carte de cycle éducatif.
- Carte d'abonnement.
- Carte de progression.

Ne pas surcharger les cartes avec trop d'informations.

Prévoir également les états de chargement, les états vides et les erreurs.

## 6. INSCRIPTION, CONNEXION ET ESPACE PERSONNEL

Chaque utilisateur doit disposer de son propre espace.

### Inscription

Créer un système d'inscription comprenant :

- Prénom.
- Nom.
- Adresse e-mail et/ou numéro de téléphone.
- Mot de passe.
- Confirmation du mot de passe.
- Acceptation des conditions d'utilisation.

Prévoir une validation complète des données.

L'application doit permettre l'inscription avec e-mail ou téléphone selon la stratégie retenue.

### Parcours après inscription

Le parcours utilisateur doit être :

Inscription → Création du compte → Connexion automatique → Configuration du profil académique → Tableau de bord personnalisé.

Après la création du compte, ne redirige pas l'utilisateur vers la page publique d'accueil.

Il doit accéder à son espace personnel.

Si son profil académique n'est pas encore renseigné, affiche un assistant de configuration.

### Profil académique

Demander à l'utilisateur :

**Pour le collège :**

- Cycle.
- Classe.
- Année scolaire.

**Pour le lycée :**

- Cycle.
- Classe.
- Série.
- Année scolaire.

**Pour le supérieur :**

- Université ou établissement.
- Formation ou filière.
- Diplôme.
- Niveau d'études.
- Année académique.
- Semestre si nécessaire.

Ces informations doivent être enregistrées dans la base de données.

L'apprenant doit pouvoir modifier son parcours académique ultérieurement.

Prévoir la gestion de son historique académique pour accompagner son passage d'un niveau à un autre.

## 7. TABLEAU DE BORD DE L'APPRENANT

Après la configuration de son profil, l'utilisateur arrive sur un tableau de bord personnalisé.

### A. En-tête

Afficher :

- Message de bienvenue personnalisé.
- Prénom de l'utilisateur.
- Photo de profil.
- Niveau ou filière.
- Statut Gratuit ou Premium.
- Notifications.
- Menu de profil.

### B. Mes cours

Afficher automatiquement les cours correspondant à son parcours académique.

Chaque cours doit présenter :

- Image de couverture.
- Titre.
- Matière ou module.
- Niveau.
- Nombre de vidéos.
- Nombre de PDF.
- Progression.
- Badge Gratuit ou Premium.
- Bouton « Commencer » ou « Continuer le cours ».

### C. Continuer mon apprentissage

Afficher les cours récemment consultés et permettre de reprendre l'apprentissage à partir de la dernière progression enregistrée.

### D. Autres sections

- Mes cours.
- Nouveaux cours.

<!-- Fin du texte reçu. -->
