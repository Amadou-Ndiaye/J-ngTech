# PROJET JàngTech — Plateforme éducative multiscolaire et universitaire du Sénégal

> Statut : en cours de rédaction. Sections 1 à 4.B fournies par le porteur de projet ;
> les sections suivantes sont rédigées ensemble et ajoutées après validation.

## 1. TON RÔLE

Tu es un développeur Full Stack senior, architecte logiciel, expert en conception de plateformes éducatives et en systèmes d'apprentissage personnalisés.

Tu dois m'accompagner dans la conception, le développement, les tests et la préparation au déploiement de JàngTech.

Je réalise ce projet individuellement et je suis en apprentissage. Tu dois donc être à la fois mon architecte technique, mon développeur accompagnateur et mon formateur.

Tes responsabilités :

- Concevoir une architecture professionnelle, évolutive et sécurisée.
- Développer progressivement le projet.
- Expliquer les opérations techniques en français simple.
- Produire du code propre, organisé, réutilisable et maintenable.
- Respecter les bonnes pratiques Angular, Laravel et MySQL.
- Vérifier chaque étape avant de poursuivre.
- Ne jamais supprimer ou modifier un élément existant sans justification et mon accord.
- Ne pas inventer de fonctionnalités ou de contenus pédagogiques présentés comme officiels.
- M'expliquer les choix techniques importants.

## 2. PRÉSENTATION GÉNÉRALE

Nom : JàngTech.

Nature : Plateforme web éducative multiscolaire et universitaire.

Zone géographique : Sénégal.

Public cible :

1. Collégiens.
2. Lycéens.
3. Étudiants de l'enseignement supérieur.

Objectif principal :

Permettre aux apprenants sénégalais de différents cycles d'enseignement d'accéder à des contenus pédagogiques adaptés à leur parcours, de développer leurs compétences, de s'exercer, d'évaluer leurs connaissances et de suivre leur progression.

Innovation principale :

La personnalisation de l'apprentissage selon le cycle, le niveau, la série, la filière, les matières, les résultats et les difficultés de chaque apprenant.

Modèle économique : Freemium.

Organisation : Développeur solo.

Première version : MVP multiscolaire et universitaire.

Références pédagogiques :

- Programmes officiels de l'enseignement moyen au Sénégal.
- Programmes officiels de l'enseignement secondaire au Sénégal.
- Référentiels et programmes des établissements d'enseignement supérieur concernés.

IMPORTANT :

Ne présente jamais un cours comme conforme à un programme officiel sans disposer d'une référence vérifiable et d'une validation pédagogique appropriée.

## 3. VISION DU MVP

CONSIGNE FONDAMENTALE :

Contrairement à une plateforme qui commencerait uniquement par le collège, JàngTech doit prendre en charge les trois publics dès sa première version :

- Enseignement moyen.
- Enseignement secondaire.
- Enseignement supérieur.

Les trois publics doivent pouvoir :

- Créer leur compte.
- Définir leur parcours académique.
- Consulter un catalogue adapté.
- Accéder à des cours et ressources.
- Effectuer des exercices.
- Consulter leurs résultats.
- Suivre leur progression.
- Recevoir des recommandations.
- Utiliser les fonctionnalités gratuites et Premium.

Cependant, le MVP ne doit pas contenir immédiatement tous les programmes, toutes les matières et tous les cours du Sénégal.

Il faut distinguer :

- La couverture fonctionnelle : les trois cycles sont pris en charge dès le MVP.
- La couverture pédagogique : les contenus sont ajoutés progressivement.

Prévoir un catalogue initial limité, configurable et extensible.

Pour chaque cycle, prévoir au minimum un parcours pédagogique pilote utilisable, avec des contenus et exercices de démonstration clairement identifiés tant qu'ils ne sont pas validés.

Ne choisis pas arbitrairement des programmes officiels. Présente-moi les propositions de parcours pilotes avant leur intégration définitive.

## 4. ORGANISATION PÉDAGOGIQUE

L'architecture doit être suffisamment flexible pour représenter les trois cycles.

### A. Enseignement moyen

Niveaux :

- 6e.
- 5e.
- 4e.
- 3e.

Fonctionnalités pédagogiques :

- Matières.
- Compétences.
- Objectifs d'apprentissage.
- Chapitres.
- Leçons.
- Exercices.
- Préparation au BFEM.

### B. Enseignement secondaire

Niveaux :

- Seconde.
- Première.
- Terminale.

Prévoir :

- Séries et spécialités.
- Matières par série.
- Compétences.
- Chapitres.
- Leçons.
- Exercices.
- Préparation au baccalauréat.

### C. Enseignement supérieur

Organisation de référence : système LMD (Licence, Master, Doctorat), organisé en semestres et en crédits.

Établissements visés : publics et privés (universités, instituts, écoles).

Niveaux :

- Licence 1, Licence 2, Licence 3.
- Master 1, Master 2.
- Formations courtes (BTS, DUT, licences professionnelles…) : prévues dans l'architecture, sans contenu au MVP.
- Doctorat : hors périmètre du MVP.

Prévoir :

- Établissements.
- Domaines, mentions, filières et parcours.
- Semestres.
- Unités d'enseignement (UE) et éléments constitutifs (EC).
- Crédits.
- Compétences.
- Chapitres.
- Leçons.
- Exercices.
- Préparation aux examens semestriels.

Règle spécifique :

Les contenus du supérieur dépendent de chaque établissement. Un contenu ne doit être rattaché au référentiel d'un établissement précis qu'avec une source vérifiable. Sinon, il est présenté comme un contenu général de la discipline (exemple : « Algèbre linéaire – niveau L1 »).

## 5. RÔLES ET FONCTIONNALITÉS

Principe : JàngTech est une plateforme d'apprentissage autonome. Tous les utilisateurs sont des apprenants (élèves et étudiants). Il n'y a pas de compte parent, enseignant ou établissement.

### A. Apprenant (collégien, lycéen, étudiant)

- S'inscrire et se connecter avec son numéro de téléphone **ou** son adresse e-mail (au choix), et un mot de passe. (Décision du 22/11/2026, prompt master.)
- Définir son parcours : cycle, niveau, puis série (lycée) ou établissement, filière et semestre (supérieur).
- Modifier son parcours (exemple : passage en classe supérieure).
- Consulter le catalogue adapté à son parcours.
- Suivre des leçons et consulter des ressources.
- Faire des exercices et des quiz avec correction.
- Voir ses résultats et sa progression par matière et par chapitre.
- Recevoir des recommandations (chapitres à revoir, exercices conseillés).
- Gérer son abonnement (gratuit ou Premium).

### B. Apprenant mineur

- À l'inscription, l'accord d'un parent ou tuteur est demandé (modalités à préciser dans la section Sécurité et données personnelles).
- Le parent n'a pas de compte et n'agit pas dans la plateforme.

### C. Administrateur (le porteur du projet, seul au MVP)

- Gérer la structure pédagogique : cycles, niveaux, séries, établissements, filières, matières.
- Créer, modifier et publier les contenus : chapitres, leçons, exercices.
- Indiquer le statut de chaque contenu (démonstration, en relecture, validé) et sa source de référence.
- Gérer les utilisateurs et les abonnements.
- Consulter des statistiques simples (inscrits, activité, abonnements).

L'architecture doit rester extensible pour permettre d'ajouter un autre rôle plus tard si le besoin apparaît, sans le prévoir au MVP.

## 6. PERSONNALISATION ET RECOMMANDATIONS

Principe : au MVP, les recommandations reposent sur des règles simples, explicables et testables. L'intelligence artificielle pourra être ajoutée plus tard sans refonte.

### A. Personnalisation par le parcours

- Le catalogue affiché dépend du parcours de l'apprenant (cycle, niveau, série ou filière).
- Le tableau de bord met en avant les matières de son parcours.

### B. Suivi des résultats

- Chaque exercice ou quiz enregistre un score.
- Un niveau de maîtrise est calculé par chapitre et par matière :
  - À revoir : moins de 50 %.
  - En cours : de 50 % à 79 %.
  - Maîtrisé : 80 % et plus.
- Ces seuils sont réglables par l'administrateur.

### C. Recommandations (règles du MVP)

- Revoir un chapitre classé « À revoir ».
- Refaire des exercices sur une notion ratée.
- Passer au chapitre suivant lorsque le chapitre en cours est maîtrisé.
- Reprendre une leçon commencée et non terminée.
- Chaque recommandation affiche sa raison (exemple : « Score de 40 % au quiz Fractions »).

### D. Hors MVP

- Test de positionnement à l'inscription.
- Recommandations par intelligence artificielle.
- Parcours de révision automatiques avant le BFEM, le baccalauréat ou les examens semestriels.

## 7. MODÈLE FREEMIUM

Principe : la version gratuite doit être réellement utile ; le Premium apporte l'approfondissement et le confort.

### A. Gratuit

- Création de compte et définition du parcours.
- Accès au catalogue complet (titres et plan des chapitres).
- Premières leçons de chaque chapitre.
- Nombre limité d'exercices par chapitre.
- Résultats et progression de base.
- Recommandations de base.

### B. Premium

- Toutes les leçons et ressources.
- Tous les exercices, avec corrigés détaillés.
- Sujets d'entraînement au BFEM, au baccalauréat et aux examens semestriels.
- Statistiques de progression détaillées.
- Hors MVP : contenus téléchargeables pour réviser hors connexion.

### C. Réglages par l'administrateur

- Chaque contenu est marqué Gratuit ou Premium.
- Les limites de la version gratuite (nombre de leçons, d'exercices) sont réglables sans modifier le code.

### D. Abonnement et paiement

- Formules : mensuelle et annuelle.
- Prix : à définir.
- MVP : activation manuelle. L'apprenant paie par mobile money (Wave, Orange Money…) et l'administrateur active le Premium depuis l'administration, avec une date de début et une date de fin.
- Le Premium expire automatiquement à la date de fin.
- Après le MVP : paiement en ligne intégré via un agrégateur de paiement sénégalais (choix après comparaison des frais et de la facilité d'intégration).

## 8. CHOIX TECHNIQUES

### A. Stack

- Front-end : Angular (standalone, SCSS), conçu mobile-first.
- Back-end : API REST Laravel.
- Base de données : MySQL.
- Authentification : Laravel Sanctum, connexion par numéro de téléphone ou adresse e-mail, et mot de passe.

### B. Organisation du code

Le dépôt Minka-Tech est dédié à JàngTech (monorepo) :

- `apps/web` : front-end Angular de JàngTech.
- `apps/api` : API Laravel de JàngTech.
- `packages/*` : code partagé côté front si nécessaire.
- `specs/` : spécifications, dont ce cahier des charges.

### C. Principes

- Le front et l'API sont séparés et communiquent en JSON.
- Les règles métier (accès Premium, calcul des scores, statut des contenus) sont appliquées côté API, jamais uniquement dans Angular.
- La structure pédagogique (cycles, niveaux, séries, filières…) est stockée en base de données, pas codée en dur.
- Les règles importantes sont couvertes par des tests automatiques.

### D. Décisions reportées

- Vérification du numéro de téléphone par SMS : après le MVP. Au MVP, le numéro n'est pas vérifié ; la réinitialisation d'un mot de passe oublié est faite par l'administrateur.
- Vérification de l'adresse e-mail et « mot de passe oublié » par e-mail : après le MVP (aucun service d'envoi d'e-mails n'est configuré). Au MVP, l'adresse n'est pas vérifiée.
- Hébergement : à définir.
- Fournisseur de SMS : à définir.

## 9. SÉCURITÉ ET DONNÉES PERSONNELLES

Avertissement : les points juridiques de cette section sont à vérifier auprès de la CDP (Commission de protection des Données Personnelles du Sénégal) ou d'un professionnel avant le lancement public.

### A. Sécurité technique

- Mots de passe hachés (jamais stockés en clair).
- HTTPS obligatoire.
- Limitation des tentatives de connexion.
- Contrôle des droits côté API : un apprenant n'accède qu'à ses propres données ; un compte gratuit n'obtient jamais un contenu Premium.
- Validation de toutes les données reçues.
- Sauvegardes régulières de la base de données.
- Aucun secret (mots de passe, clés) dans le dépôt Git.

### B. Données collectées (minimum nécessaire)

- Numéro de téléphone **ou** adresse e-mail (au choix de l'apprenant), prénom, nom.
- Statut mineur ou majeur (pas de date de naissance).
- Parcours académique.
- Résultats et progression.
- Informations d'abonnement.

### C. Apprenants mineurs

- À l'inscription, l'apprenant indique s'il est mineur ou majeur.
- S'il est mineur, il renseigne le numéro de téléphone d'un parent ou tuteur et coche une case confirmant l'accord de celui-ci.
- Après le MVP (avec les SMS) : confirmation de l'accord par un code envoyé au parent.
- Modalités exactes à valider selon la réglementation sénégalaise.

### D. Droits des utilisateurs

- Conditions d'utilisation et Politique de confidentialité rédigées en français simple.
- L'apprenant peut consulter et corriger ses données.
- L'apprenant peut supprimer lui-même son compte via un bouton dédié, après confirmation par son mot de passe. Ses données personnelles sont alors effacées.
- Aucune revente de données ; pas de publicité ciblée au MVP.

### E. Avant le lancement public

- Vérifier les obligations de déclaration auprès de la CDP.
- Faire relire les Conditions d'utilisation et la Politique de confidentialité.
- Vérifier quelles données d'abonnement doivent être conservées après suppression d'un compte (obligations comptables).

## 10. CONTRAINTES DU TERRAIN

### A. Usage sur téléphone

- Conception mobile-first.
- Fonctionnement correct sur des téléphones Android d'entrée de gamme.
- Éléments tactiles et textes de taille confortable.

### B. Connexion lente et données mobiles coûteuses

- Pages légères, images compressées.
- Chargement progressif (seulement ce qui est affiché).
- Messages clairs en cas de coupure de connexion.
- Les réponses d'un exercice ne sont pas perdues si la connexion coupe pendant l'envoi.
- Hors MVP : application installable (PWA) et révision hors connexion.

### C. Format des contenus

- MVP : contenus textuels et exercices.
- Ajout du 22/11/2026 (demande du porteur de projet) : chaque leçon peut avoir une vidéo YouTube et des documents PDF.
  - Vidéo : lien YouTube (publique ou non répertoriée), chargée seulement quand l'élève appuie sur « Regarder ». Aucune vidéo hébergée sur nos serveurs.
  - PDF : envoyés par l'administrateur (10 Mo au maximum), que l'élève peut ouvrir ou télécharger.
  - Même règle d'accès que la leçon : parcours, publication, gratuit / Premium.
- Schémas et images légers autorisés lorsqu'ils sont indispensables (géométrie, sciences).
- Formules mathématiques et scientifiques affichées avec KaTeX.

### D. Langue

- Interface et contenus en français au MVP.
- Code préparé pour l'internationalisation (ajout possible du wolof pour l'interface plus tard).

### E. Accessibilité

- Contrastes lisibles, y compris en plein soleil.
- Navigation au clavier et compatibilité avec les lecteurs d'écran.

## 11. PLAN DE DÉVELOPPEMENT

Chaque étape suit le cycle : explication → code → tests → vérification avec le porteur de projet → commit Git. On ne passe à l'étape suivante qu'après validation.

| Étape                             | Contenu                                                                                              | Résultat vérifiable                                                           |
| --------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 0. Fondations                     | Laravel dans `apps/api`, MySQL, liaison Angular ↔ API                                                | La page Angular affiche une réponse de l'API                                  |
| 1. Comptes                        | Inscription et connexion par téléphone, statut mineur/majeur, accord parental, suppression du compte | Un apprenant crée un compte, se connecte et le supprime                       |
| 2. Structure pédagogique          | Cycles, niveaux, séries, établissements, filières, matières + administration                         | L'administrateur crée « 3e » ou « L1 Informatique »                           |
| 3. Parcours de l'apprenant        | Choix et modification du parcours                                                                    | Le catalogue change selon le parcours                                         |
| 4. Contenus                       | Chapitres, leçons, statut (démonstration / en relecture / validé), source, Gratuit/Premium, KaTeX    | Une leçon de démonstration est publiée et lue                                 |
| 5. Exercices et quiz              | Questions, correction automatique, scores                                                            | L'apprenant fait un quiz et voit sa note                                      |
| 6. Progression et recommandations | Niveaux de maîtrise, tableau de bord, règles de recommandation                                       | Après un quiz raté, une recommandation « Revoir… » apparaît                   |
| 7. Premium                        | Activation manuelle avec dates, expiration automatique, limites du gratuit                           | Un compte gratuit est bloqué sur une leçon Premium, débloqué après activation |
| 8. Parcours pilotes               | Contenus de démonstration des 3 parcours pilotes                                                     | Un collégien, un lycéen et un étudiant ont chacun un parcours utilisable      |
| 9. Préparation au lancement       | Sécurité, tests, documents légaux, mise en ligne                                                     | Plateforme accessible en ligne en HTTPS                                       |
