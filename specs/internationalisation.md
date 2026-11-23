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
- Textes déjà marqués : le cadre présent sur toutes les pages (lien d'évitement, menu,
  boutons de compte, pied de page, slogan) et les titres des onglets.
- Essai réalisé le 23/11/2026 avec une langue fictive (« [WO] … ») : la version « wo » se
  construit, avec `lang="wo"` et les textes remplacés ; la version française est inchangée.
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

Les autres pages seront marquées progressivement, en suivant cette règle.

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
