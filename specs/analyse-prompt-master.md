# Prompt master : ce qui existe, ce qui manque, ce qui est à décider

Analyse du 22/11/2026 de `specs/prompt-master.md` (sections 1 à 7.D) par rapport à l'état du code.

## Déjà fait

| Demande                                                                                                                 | Où                                                        |
| ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Laravel + MySQL + Angular, fonctionnalités réellement connectées                                                        | toute l'application (164 tests API, 141 tests front)      |
| Freemium Gratuit / Premium, activation manuelle                                                                         | page /premium, administration « Premium »                 |
| Vidéos et PDF dans les cours                                                                                            | leçons : lien YouTube + documents PDF                     |
| Collège 6e–3e, lycée Seconde–Terminale avec séries                                                                      | structure pédagogique + administration                    |
| Supérieur : établissements, filières, niveaux L1–M2, semestres                                                          | idem ; structure distincte du collège/lycée               |
| Ajouter niveaux, filières, établissements sans toucher au code                                                          | administration                                            |
| Parcours pilotes pour chaque cycle                                                                                      | `specs/parcours-pilotes.md`                               |
| Inspiration Xarala, identité originale, variables CSS de couleur                                                        | refonte étapes 1 à 6 (`--jt-*`)                           |
| Accueil : header, menu, Connexion/Inscription, hero, 3 cycles, cours, avantages, Premium, appel à l'inscription, footer | accueil                                                   |
| Carte de cours : image, badge Gratuit/Premium, niveau, matière, ressources, bouton                                      | `carte-cours.ts`                                          |
| Inscription → connexion automatique → parcours → espace personnel                                                       | /inscription → /mon-parcours → /catalogue (« Mes cours ») |
| Modifier son parcours                                                                                                   | « Modifier mon parcours »                                 |
| Tableau de bord : bienvenue + prénom, niveau, progression, reprendre                                                    | « Mes cours »                                             |
| Accessibilité WCAG AA, mobile, pages légères                                                                            | contrôle axe-core de 38 pages                             |

## Manque (à développer)

1. **Analyse documentée de Xarala.co** avec captures (4 pages demandées) : l'inspiration a été faite, mais sans captures archivées.
2. **Accueil** : sections « Cours populaires » et « Cours gratuits » distinctes ; présentation de JàngTech plus visible.
3. **Cartes distinctes** : vidéo, PDF, cycle, abonnement, progression (seule la carte de cours est un composant).
   Cartes : nom du formateur (champ inexistant), durée.
4. **Profil académique** : année scolaire / académique, diplôme (Licence, Master…) pour le supérieur,
   type d'établissement (université, école, institut), **historique académique** (passage d'un niveau à l'autre).
5. **Supérieur** : unités d'enseignement (UE) regroupant les modules (aujourd'hui : une matière = un EC, sans UE).
6. **Tableau de bord** :
   - en-tête : photo de profil, statut Gratuit/Premium, notifications, menu de profil ;
   - « Mes cours » en cartes : image, nombre de vidéos et de PDF, badge, bouton « Commencer » / « Continuer le cours » par cours ;
   - « Continuer mon apprentissage » : plusieurs cours récemment consultés (aujourd'hui : une seule leçon) ;
   - « Nouveaux cours ».

## À décider par le porteur de projet

- **Inscription par e-mail** : aujourd'hui, téléphone uniquement (choix du cahier des charges, section 9.B : données minimales).
- **Témoignages de démonstration** : le prompt les demande « clairement identifiés » ; ils viennent d'être retirés
  de l'accueil (seuls de vrais témoignages publiés s'affichent).
- **Photo de profil** : nouvelle donnée personnelle (stockage, mineurs) ; **notifications** : lesquelles ?
- **Formateur** : afficher un nom d'enseignant sur les cours ? (aucun formateur enregistré aujourd'hui).

## Décisions du porteur de projet (22/11/2026)

- Inscription : **téléphone OU e-mail**, au choix de l'élève.
- Témoignages : **seulement de vrais témoignages** (pas d'exemples de démonstration).
- En-tête : **pastille avec l'initiale** (pas de photo stockée) et **notifications internes simples**
  (Premium activé, Premium qui expire bientôt, nouveaux cours du parcours).
- Ordre : **tableau de bord d'abord**.

## Plan

| #   | Étape                                                                                              | État    |
| --- | -------------------------------------------------------------------------------------------------- | ------- |
| P1  | Tableau de bord : en-tête (initiale, parcours, statut), cours en cartes, continuer, nouveaux cours | fait    |
| P2  | Notifications internes                                                                             | fait    |
| P3  | Inscription et connexion par téléphone ou e-mail                                                   | fait    |
| P4  | Profil académique : année scolaire, diplôme, type d'établissement, historique, UE                  | à faire |
| P5  | Analyse Xarala avec captures ; accueil (cours populaires, cours gratuits) ; cartes distinctes      | à faire |
