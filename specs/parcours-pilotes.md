# Parcours pilotes (étape 8)

Un parcours pilote par cycle, pour vérifier que la plateforme fonctionne de bout en bout.

**Statut de tous ces contenus : démonstration.** Ils ont été rédigés pour tester la plateforme. Ils ne sont présentés comme conformes à aucun programme officiel et n'ont pas de source de référence. Avant de passer un contenu en « validé », il faut une source vérifiable et une relecture par un enseignant. L'administration impose déjà la source.

| Cycle      | Parcours                                                                | Chapitres                                        | Compte de démonstration        |
| ---------- | ----------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------ |
| Moyen      | 3e · Mathématiques                                                      | Équations du premier degré ; Théorème de Thalès  | Moussa (mineur) · 77 000 00 02 |
| Secondaire | Terminale · série S2 · Mathématiques                                    | Suites numériques ; Fonction logarithme népérien | Fatou · 77 000 00 03           |
| Supérieur  | Licence 1 · S1 · Algèbre linéaire, contenu général (sans établissement) | Systèmes linéaires ; Matrices                    | Awa · 77 000 00 01             |

Mot de passe des comptes de démonstration : `motdepasse1` (développement local uniquement).

## Pourquoi ces choix

- **Mathématiques au collège et au lycée** : discipline commune aux élèves concernés, avec formules (cela teste KaTeX) et auto-correction simple.
- **Série S2** : série scientifique du baccalauréat sénégalais. Seul le code « S2 » est saisi, sans description officielle.
- **Algèbre linéaire en L1, contenu général** : c'est l'exemple du cahier des charges (section 4.C). Aucun établissement n'est cité, parce qu'on n'a pas de référentiel vérifiable.

## Ce que les pilotes permettent de vérifier

- Gratuit/Premium :
  - en 3e, la 3e leçon et le 2e quiz du premier chapitre sont marqués Premium ;
  - partout, la limite gratuite par défaut est de 2 leçons et 1 exercice par chapitre.
- Recommandations : après un quiz raté, « Revoir le chapitre… » apparaît, avec sa raison.

## À faire avant le lancement

- Faire relire chaque contenu par un enseignant de la discipline.
- Choisir les vrais parcours pilotes à partir des programmes officiels (avec leurs références).
- Remplacer ou compléter ces contenus.

Tout se modifie depuis l'administration, sans toucher au code. Le contenu est créé par `database/seeders/PiloteSeeder.php`.
