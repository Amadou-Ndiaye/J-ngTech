# Revue du cahier des charges (2026-11-23)

Comparaison de `cahier-des-charges.md` avec ce qui existe réellement dans le code
(API Laravel et site Angular), après les étapes du prompt master.

## Déjà en place

| Section       | Exigence                                                                                                                           | Où                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 3             | Les 3 cycles pris en charge ; un parcours pilote de démonstration par cycle                                                        | `parcours-pilotes.md` (3e maths, Terminale S2 maths, L1 algèbre) |
| 4             | Niveaux, séries, établissements, domaines, mentions, filières, semestres, crédits, UE / EC, chapitres, leçons, exercices           | structure pédagogique + administration                           |
| 4.C           | Contenu général ou rattaché à un établissement avec source                                                                         | filière facultative, source obligatoire pour « validé »          |
| 5.A           | Compte téléphone ou e-mail, parcours modifiable, catalogue adapté, leçons, quiz corrigés, progression, abonnement                  |                                                                  |
| 5.B           | Mineur : téléphone d'un parent et case d'accord                                                                                    | inscription                                                      |
| 5.C           | Administration : structure, contenus avec statut et source, utilisateurs, Premium, statistiques simples                            | `/admin`                                                         |
| 6             | Maîtrise par chapitre et par matière, seuils réglables, 4 règles de recommandation avec leur raison                                | `Services/Progression.php`, réglages                             |
| 7.A, 7.C, 7.D | Gratuit réellement utile, limites réglables, Premium activé à la main avec dates et expiration automatique                         |                                                                  |
| 8             | Angular / Laravel / MySQL / Sanctum, règles métier côté API, tests automatiques                                                    |                                                                  |
| 8.D           | Mot de passe oublié : réinitialisé par l'administrateur                                                                            | `Admin/UtilisateurController`                                    |
| 9.A           | Mots de passe hachés, tentatives limitées, droits contrôlés côté API, validation                                                   |                                                                  |
| 9.D           | Conditions et confidentialité, suppression du compte par l'apprenant                                                               |                                                                  |
| 10            | Mobile d'abord, pages légères, réponses d'exercice gardées en cas de coupure, vidéos au clic, PDF, KaTeX, accessibilité (axe-core) |                                                                  |

## Manque

| #   | Section                | Exigence                                                                                | État                                                                                                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 9.D                    | « L'apprenant peut consulter **et corriger** ses données »                              | **fait** : « Mon compte » permet de corriger prénom, nom, téléphone, e-mail, numéro du parent, et de changer le mot de passe                                                                                                                                                                                                                                                            |
| 2   | 7.B                    | Premium : « sujets d'entraînement au BFEM, au baccalauréat et aux examens semestriels » | **fait** : page admin « Sujets d'examen », section dans chaque matière, corrigé affiché à la demande ; aucun vrai sujet saisi pour l'instant                                                                                                                                                                                                                                            |
| 3   | 7.B                    | Premium : « statistiques de progression détaillées »                                    | **fait** : page « Mes statistiques » (chiffres clés, activité sur 8 semaines, détail par matière, évolution des notes) ; le Gratuit garde la progression de base                                                                                                                                                                                                                        |
| 4   | 4.A–C                  | « Compétences » et « objectifs d'apprentissage »                                        | **fait** : compétences par matière du programme (page admin « Compétences ») et objectifs par chapitre, affichés sur la page matière et la fiche publique ; aucun contenu réel saisi                                                                                                                                                                                                    |
| 5   | 10.D                   | « Code préparé pour l'internationalisation »                                            | **fait** : outil en place (`@angular/localize`, langue source fr), 716 textes marqués (pages publiques et pages élève ; administration volontairement en français), essai de construction réussi ; voir `specs/internationalisation.md`                                                                                                                                                 |
| 6   | 9.A, 9.E, 11 (étape 9) | HTTPS, sauvegardes, déclaration CDP, relecture des documents légaux, mise en ligne      | **préparé** (23/11/2026) : guide `docs/deploiement.md` à jour (Nginx, PDF, taille des envois, mises à jour), commande `jangtech:verifier-production`, script de sauvegarde base + PDF (`tools/serveur/sauvegarder.sh`, restauration essayée), version de production vérifiée (36 contrôles). Reste au porteur de projet : hébergeur, domaine, CDP, relecture des documents légaux, prix |

## Ordre proposé

1. **Modifier ses informations** (n° 1) : obligation sur les données personnelles, petite étape.
2. **Sujets d'entraînement aux examens** (n° 2) : principal apport du Premium encore absent.
3. **Statistiques détaillées pour le Premium** (n° 3).
4. **Compétences et objectifs d'apprentissage** (n° 4).
5. **Préparation à l'internationalisation** (n° 5) : utile seulement quand le wolof sera prévu.
6. **Mise en ligne** (n° 6) : après le choix de l'hébergement.
