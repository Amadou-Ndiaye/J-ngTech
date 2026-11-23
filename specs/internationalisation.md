# Internationalisation (cahier des charges, 10.D)

> « Interface et contenus en français au MVP. Code préparé pour l'internationalisation
> (ajout possible du wolof pour l'interface plus tard). »

Le site reste **en français**. Cette page explique comment le code est préparé et comment
ajouter une langue plus tard.

## Ce qui est en place

- Outil officiel d'Angular : `@angular/localize`.
- Langue source déclarée dans `apps/web/angular.json` : `"i18n": { "sourceLocale": "fr" }`.
- Extraction des textes : `pnpm --filter @minka/web i18n:extraire`. Elle produit
  `apps/web/src/locale/messages.xlf` (format XLIFF 2.0, lisible par les outils de traduction).
- Textes marqués (790 au 23/11/2026) : toutes les pages publiques et toutes les pages de
  l'élève — cadre commun, titres des onglets, gabarits, libellés d'accessibilité, messages
  des formulaires et textes écrits dans le code (listes, avantages Premium, conseils…).
- Pluriels écrits avec la syntaxe ICU (`{n, plural, one {…} other {…}}`) là où le nombre
  change la phrase, pour que chaque langue applique ses propres règles.
- Libellés d'accessibilité avec une partie variable (« Avancement en Mathématiques ») :
  regroupés dans `apps/web/src/app/core/i18n/libelles.ts`, avec `$localize`.
- Essai réalisé le 23/11/2026 avec une langue fictive (« [WO] … ») : la version « wo » se
  construit, avec `lang="wo"` et les 716 textes remplacés ; la version française est inchangée.
  L'essai a été retiré : aucune traduction n'est inventée.

## Règle pour tout nouveau texte

1. Dans un gabarit, ajouter `i18n` avec un identifiant stable :
   `<h2 i18n="@@pied.apprendre">Apprendre</h2>`.
   Pour un attribut : `aria-label="…" i18n-aria-label="@@cadre.navigationPrincipale"`.
2. Dans le code TypeScript : `` $localize`:@@menu.accueil:Accueil` ``.
3. Pas de ternaire entre deux textes (`{{ a ? 'Oui' : 'Non' }}`) : utiliser `@if` avec un
   `<ng-container i18n="@@…">` pour chaque texte.
4. Identifiants : `zone.nomCourt` (`cadre.`, `menu.`, `pied.`, `titre.`, `commun.`…). Un même
   texte réutilisé garde le même identifiant et exactement le même contenu.
5. Relancer `i18n:extraire` et enregistrer `messages.xlf` avec la modification.

## Ce qui n'est volontairement pas marqué

- L'**administration** (`features/admin`) : elle sert seulement à l'équipe JàngTech et reste
  en français.
- La fonction `pluriel()` de `features/cours/cours.ts` (ajout d'un « s ») sert encore pour
  quelques résumés (« 3 chapitres · 12 leçons »). Elle suit la règle française : à remplacer
  par des pluriels ICU au moment d'ajouter une langue.
- Les textes que le code compare à des données reçues de l'API.

## Ce qui ne se traduit pas ici

- Les **contenus** (leçons, exercices, sujets, compétences, questions fréquentes) viennent de
  la base de données. Les traduire demandera un champ par langue ou une table de traductions :
  à décider le moment venu.
- Les **messages de l'API** (erreurs de formulaire, par exemple) sont en français dans Laravel.
  Laravel sait gérer plusieurs langues (`lang/fr`, `lang/wo`) : à faire au même moment.

## Ajouter le wolof, le moment venu

1. Faire traduire `messages.xlf` par une personne qui parle wolof (jamais de traduction
   automatique non relue). Le fichier traduit s'appelle `messages.wo.xlf`.
2. Dans `angular.json`, ajouter : `"locales": { "wo": "src/locale/messages.wo.xlf" }`.
3. Construire : `pnpm --filter @minka/web ng build --localize`. On obtient `fr/` et `wo/`.
4. Prévoir sur le serveur une adresse par langue (par exemple `/wo/`) et un sélecteur de
   langue dans le menu.
