import {
  ABONNEMENTS,
  CHAPITRES,
  COMPETENCES,
  DOCUMENTS,
  IMAGES,
  EXERCICES,
  LECONS,
  QUESTIONS,
  QUESTIONS_FREQUENTES,
  SUJETS,
  TEMOIGNAGES,
  REGLAGES,
  UTILISATEURS,
} from './configs-contenus';
import {
  ConditionAffichage,
  ConfigRessource,
  ElementAdmin,
  OptionChoix,
  texte,
} from './ressource/ressource';

/*
 * Configuration des pages d'administration de la structure pédagogique.
 * Chaque page réutilise le composant générique PageRessource.
 */

export const NIVEAUX: ConfigRessource = {
  titre: 'Niveaux',
  singulier: 'niveau',
  endpoint: 'niveaux',
  description: 'Les niveaux standard sont pré-remplis. Ajoutez-en si besoin (ex. BTS).',
  nomElement: (n) => texte(n, 'libelle'),
  colonnes: [
    { libelle: 'Cycle', valeur: (n) => texte(n, 'cycle', 'libelle') },
    { libelle: 'Niveau', valeur: (n) => texte(n, 'libelle') },
    { libelle: 'Diplôme', valeur: (n) => texte(n, 'diplome') || '—' },
    { libelle: 'Code', valeur: (n) => texte(n, 'code') },
    { libelle: 'Ordre', valeur: (n) => texte(n, 'ordre') },
  ],
  champs: [
    {
      cle: 'cycle_id',
      libelle: 'Cycle',
      type: 'choix',
      obligatoire: true,
      options: { endpoint: 'cycles', libelle: (c) => texte(c, 'libelle') },
    },
    { cle: 'libelle', libelle: 'Intitulé', type: 'texte', obligatoire: true },
    {
      cle: 'code',
      libelle: 'Code',
      type: 'texte',
      obligatoire: true,
      aide: 'Minuscules, chiffres et tirets (ex. bts1).',
    },
    {
      cle: 'ordre',
      libelle: "Ordre d'affichage",
      type: 'nombre',
      obligatoire: true,
      min: 1,
      max: 50,
    },
    {
      cle: 'premier_semestre',
      libelle: 'Premier semestre',
      type: 'nombre',
      min: 1,
      max: 9,
      aide: 'Numérotation LMD : 1 pour L1 (S1-S2), 3 pour L2 (S3-S4)… 9 pour M2 (S9-S10).',
      visibleSi: (valeurs, options) => codeDuCycleChoisi(valeurs, options) === 'superieur',
    },
    {
      cle: 'diplome',
      libelle: 'Diplôme préparé',
      type: 'texte',
      aide: 'Ex. Licence, Master, BTS, DUT. Les apprenants choisissent d’abord leur diplôme.',
      visibleSi: (valeurs, options) => codeDuCycleChoisi(valeurs, options) === 'superieur',
    },
  ],
};

/** Code du cycle choisi dans le formulaire des niveaux. */
function codeDuCycleChoisi(
  valeurs: Record<string, unknown>,
  options: Record<string, OptionChoix[]>,
): string | null {
  const cycle = options['cycle_id']?.find((option) => option.valeur === valeurs['cycle_id']);
  return texte(cycle?.donnees, 'code') || null;
}

export const SERIES: ConfigRessource = {
  titre: 'Séries',
  singulier: 'série',
  endpoint: 'series',
  description: 'Séries du lycée. Saisissez-les à partir des textes officiels.',
  nomElement: (s) => texte(s, 'code'),
  colonnes: [
    { libelle: 'Code', valeur: (s) => texte(s, 'code') },
    { libelle: 'Intitulé', valeur: (s) => texte(s, 'libelle') },
  ],
  champs: [
    { cle: 'code', libelle: 'Code', type: 'texte', obligatoire: true },
    { cle: 'libelle', libelle: 'Intitulé', type: 'texte', obligatoire: true },
  ],
};

const CATEGORIES: OptionChoix[] = [
  { valeur: 'universite', libelle: 'Université' },
  { valeur: 'ecole', libelle: 'École supérieure' },
  { valeur: 'institut', libelle: 'Institut de formation' },
];

const TYPES_ETABLISSEMENT: OptionChoix[] = [
  { valeur: 'public', libelle: 'Public' },
  { valeur: 'prive', libelle: 'Privé' },
];

export const ETABLISSEMENTS: ConfigRessource = {
  titre: 'Établissements',
  singulier: 'établissement',
  endpoint: 'etablissements',
  description: 'Universités, écoles supérieures et instituts de formation.',
  nomElement: (e) => texte(e, 'nom'),
  colonnes: [
    { libelle: 'Nom', valeur: (e) => texte(e, 'nom') },
    { libelle: 'Sigle', valeur: (e) => texte(e, 'sigle') },
    {
      libelle: 'Catégorie',
      valeur: (e) => CATEGORIES.find((c) => c.valeur === texte(e, 'categorie'))?.libelle ?? '',
    },
    {
      libelle: 'Type',
      valeur: (e) => (texte(e, 'type') === 'prive' ? 'Privé' : 'Public'),
    },
    { libelle: 'Ville', valeur: (e) => texte(e, 'ville') },
  ],
  champs: [
    { cle: 'nom', libelle: 'Nom', type: 'texte', obligatoire: true },
    { cle: 'sigle', libelle: 'Sigle', type: 'texte' },
    {
      cle: 'categorie',
      libelle: 'Catégorie',
      type: 'choix',
      obligatoire: true,
      options: { statique: CATEGORIES },
    },
    {
      cle: 'type',
      libelle: 'Type',
      type: 'choix',
      obligatoire: true,
      options: { statique: TYPES_ETABLISSEMENT },
    },
    { cle: 'ville', libelle: 'Ville', type: 'texte' },
  ],
};

const nomCourtEtablissement = (element: unknown): string =>
  texte(element, 'etablissement', 'sigle') || texte(element, 'etablissement', 'nom');

export const FILIERES: ConfigRessource = {
  titre: 'Filières',
  singulier: 'filière',
  endpoint: 'filieres',
  nomElement: (f) => texte(f, 'libelle'),
  colonnes: [
    { libelle: 'Filière', valeur: (f) => texte(f, 'libelle') },
    { libelle: 'Établissement', valeur: nomCourtEtablissement },
    { libelle: 'Domaine', valeur: (f) => texte(f, 'domaine') },
    { libelle: 'Mention', valeur: (f) => texte(f, 'mention') },
  ],
  champs: [
    {
      cle: 'etablissement_id',
      libelle: 'Établissement',
      type: 'choix',
      obligatoire: true,
      options: { endpoint: 'etablissements', libelle: (e) => texte(e, 'nom') },
    },
    { cle: 'libelle', libelle: 'Intitulé de la filière', type: 'texte', obligatoire: true },
    { cle: 'domaine', libelle: 'Domaine', type: 'texte' },
    { cle: 'mention', libelle: 'Mention', type: 'texte' },
  ],
};

export const MATIERES: ConfigRessource = {
  titre: 'Matières',
  singulier: 'matière',
  endpoint: 'matieres',
  description: 'Catalogue des disciplines. Dans le supérieur, une matière correspond à un EC.',
  nomElement: (m) => texte(m, 'libelle'),
  colonnes: [{ libelle: 'Intitulé', valeur: (m) => texte(m, 'libelle') }],
  champs: [{ cle: 'libelle', libelle: 'Intitulé', type: 'texte', obligatoire: true }],
};

/** Code du cycle (moyen, secondaire, superieur) du niveau choisi dans le formulaire. */
export function cycleDuNiveauChoisi(
  valeurs: Record<string, unknown>,
  options: Record<string, OptionChoix[]>,
): string | null {
  const niveau = options['niveau_id']?.find((option) => option.valeur === valeurs['niveau_id']);
  return texte(niveau?.donnees, 'cycle', 'code') || null;
}

const auLycee: ConditionAffichage = (valeurs, options) =>
  cycleDuNiveauChoisi(valeurs, options) === 'secondaire';

const auSuperieur: ConditionAffichage = (valeurs, options) =>
  cycleDuNiveauChoisi(valeurs, options) === 'superieur';

const seriesOuFiliere = (p: ElementAdmin): string => {
  if (p['filiere']) {
    return `${texte(p, 'filiere', 'libelle')} (${nomCourtEtablissement(p['filiere'])})`;
  }
  const cycle = texte(p, 'niveau', 'cycle', 'code');
  if (cycle === 'superieur') {
    return 'Contenu général';
  }
  return texte(p, 'serie', 'code') || (cycle === 'secondaire' ? 'Toutes' : '');
};

export const PROGRAMMES: ConfigRessource = {
  titre: 'Programme',
  singulier: 'ligne de programme',
  endpoint: 'programmes',
  description:
    'Indique quelle matière est enseignée à quel niveau. Les champs série, filière, semestre et crédits apparaissent selon le cycle du niveau choisi.',
  nomElement: (p) => `${texte(p, 'matiere', 'libelle')} – ${texte(p, 'niveau', 'libelle')}`,
  colonnes: [
    { libelle: 'Niveau', valeur: (p) => texte(p, 'niveau', 'libelle') },
    { libelle: 'Matière', valeur: (p) => texte(p, 'matiere', 'libelle') },
    { libelle: 'Série / Filière', valeur: seriesOuFiliere },
    { libelle: 'Semestre', valeur: (p) => texte(p, 'semestre') },
    { libelle: 'Crédits', valeur: (p) => texte(p, 'credits') },
    { libelle: 'UE', valeur: (p) => texte(p, 'unite_enseignement') },
  ],
  champs: [
    {
      cle: 'niveau_id',
      libelle: 'Niveau',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'niveaux',
        libelle: (n) => `${texte(n, 'libelle')} (${texte(n, 'cycle', 'libelle')})`,
      },
    },
    {
      cle: 'matiere_id',
      libelle: 'Matière',
      type: 'choix',
      obligatoire: true,
      options: { endpoint: 'matieres', libelle: (m) => texte(m, 'libelle') },
    },
    {
      cle: 'serie_id',
      libelle: 'Série',
      type: 'choix',
      aide: 'Laisser vide si la matière est commune à toutes les séries.',
      options: {
        endpoint: 'series',
        libelle: (s) => `${texte(s, 'code')} – ${texte(s, 'libelle')}`,
      },
      visibleSi: auLycee,
    },
    {
      cle: 'filiere_id',
      libelle: 'Filière',
      type: 'choix',
      aide: 'Laisser vide pour un contenu général de la discipline (tous établissements).',
      options: {
        endpoint: 'filieres',
        libelle: (f) => `${texte(f, 'libelle')} (${nomCourtEtablissement(f)})`,
      },
      visibleSi: auSuperieur,
    },
    {
      cle: 'semestre',
      libelle: 'Semestre',
      type: 'nombre',
      min: 1,
      max: 10,
      aide: 'Obligatoire. L1 : S1 ou S2, L2 : S3 ou S4, L3 : S5 ou S6, M1 : S7 ou S8, M2 : S9 ou S10.',
      visibleSi: auSuperieur,
    },
    {
      cle: 'credits',
      libelle: 'Crédits',
      type: 'nombre',
      min: 1,
      max: 60,
      visibleSi: auSuperieur,
    },
    {
      cle: 'unite_enseignement_id',
      libelle: 'Unité d’enseignement (UE)',
      type: 'choix',
      aide: 'Facultatif. L’UE doit avoir le même niveau et le même semestre que le module.',
      options: {
        endpoint: 'unites-enseignement',
        libelle: (u) =>
          `${texte(u, 'niveau')} · S${texte(u, 'semestre')} · ${texte(u, 'intitule')}` +
          (texte(u, 'filiere') ? ` (${texte(u, 'filiere')})` : ''),
      },
      visibleSi: auSuperieur,
    },
  ],
};

export const UNITES_ENSEIGNEMENT: ConfigRessource = {
  titre: 'Unités d’enseignement',
  singulier: 'unité d’enseignement',
  endpoint: 'unites-enseignement',
  description:
    'Supérieur : une UE regroupe les modules d’un semestre (ex. « UE1 – Mathématiques fondamentales »). Rattachez ensuite chaque module à son UE dans « Programme ».',
  nomElement: (u) => texte(u, 'intitule'),
  colonnes: [
    { libelle: 'Niveau', valeur: (u) => texte(u, 'niveau') },
    { libelle: 'Semestre', valeur: (u) => `S${texte(u, 'semestre')}` },
    { libelle: 'UE', valeur: (u) => texte(u, 'intitule') },
    { libelle: 'Filière', valeur: (u) => texte(u, 'filiere') || 'Commune' },
    { libelle: 'Crédits', valeur: (u) => texte(u, 'credits') },
    { libelle: 'Modules', valeur: (u) => texte(u, 'nombre_modules') },
  ],
  champs: [
    {
      cle: 'niveau_id',
      libelle: 'Niveau',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'niveaux',
        libelle: (n) => `${texte(n, 'libelle')} (${texte(n, 'cycle', 'libelle')})`,
      },
    },
    {
      cle: 'semestre',
      libelle: 'Semestre',
      type: 'nombre',
      obligatoire: true,
      min: 1,
      max: 10,
      aide: 'L1 : S1 ou S2, L2 : S3 ou S4, L3 : S5 ou S6, M1 : S7 ou S8, M2 : S9 ou S10.',
    },
    {
      cle: 'filiere_id',
      libelle: 'Filière',
      type: 'choix',
      aide: 'Vide = UE commune à tous les établissements (contenus généraux).',
      options: {
        endpoint: 'filieres',
        libelle: (f) => `${texte(f, 'libelle')} (${nomCourtEtablissement(f)})`,
      },
    },
    { cle: 'code', libelle: 'Code', type: 'texte', aide: 'Facultatif, ex. UE1 ou INF111.' },
    { cle: 'libelle', libelle: 'Intitulé', type: 'texte', obligatoire: true },
    { cle: 'credits', libelle: 'Crédits', type: 'nombre', min: 1, max: 60 },
    {
      cle: 'ordre',
      libelle: "Ordre d'affichage",
      type: 'nombre',
      obligatoire: true,
      min: 1,
      max: 99,
    },
  ],
};

/** Ordre d'apparition dans le menu de l'administration. */
export const PAGES_ADMIN = [
  { chemin: 'programme', config: PROGRAMMES },
  { chemin: 'chapitres', config: CHAPITRES },
  { chemin: 'competences', config: COMPETENCES },
  { chemin: 'lecons', config: LECONS },
  { chemin: 'documents', config: DOCUMENTS },
  { chemin: 'images', config: IMAGES },
  { chemin: 'exercices', config: EXERCICES },
  { chemin: 'questions', config: QUESTIONS },
  { chemin: 'sujets', config: SUJETS },
  { chemin: 'matieres', config: MATIERES },
  { chemin: 'niveaux', config: NIVEAUX },
  { chemin: 'series', config: SERIES },
  { chemin: 'etablissements', config: ETABLISSEMENTS },
  { chemin: 'filieres', config: FILIERES },
  { chemin: 'unites-enseignement', config: UNITES_ENSEIGNEMENT },
  { chemin: 'utilisateurs', config: UTILISATEURS },
  { chemin: 'premium', config: ABONNEMENTS },
  { chemin: 'questions-frequentes', config: QUESTIONS_FREQUENTES },
  { chemin: 'temoignages', config: TEMOIGNAGES },
  { chemin: 'reglages', config: REGLAGES },
] as const;
