/** Données de l'étape 3 telles que renvoyées par l'API. */

import { Maitrise, Recommandation } from '../apprentissage/apprentissage';

export type CodeCycle = 'moyen' | 'secondaire' | 'superieur';

export interface Niveau {
  id: number;
  cycle_id: number;
  code: string;
  libelle: string;
  /** Supérieur : diplôme préparé (Licence, Master…). Null ou absent ailleurs. */
  diplome?: string | null;
  ordre: number;
  /** Dans le supérieur, les 2 semestres du niveau (ex. L2 → [3, 4]). Vide sinon. */
  semestres: number[];
  cycle?: { id: number; code: CodeCycle; libelle: string };
}

export interface Cycle {
  id: number;
  code: CodeCycle;
  libelle: string;
  niveaux: Niveau[];
}

export interface Serie {
  id: number;
  code: string;
  libelle: string;
}

export type CategorieEtablissement = 'universite' | 'ecole' | 'institut';

export interface Etablissement {
  id: number;
  nom: string;
  sigle: string | null;
  /** Université, école supérieure ou institut de formation. */
  categorie?: CategorieEtablissement;
}

/** Titres des groupes d'établissements, dans l'ordre d'affichage. */
export const CATEGORIES_ETABLISSEMENT: readonly { code: CategorieEtablissement; titre: string }[] =
  [
    { code: 'universite', titre: $localize`:@@parcours.universites:Universités` },
    { code: 'ecole', titre: $localize`:@@parcours.ecolesSuperieures:Écoles supérieures` },
    { code: 'institut', titre: $localize`:@@parcours.institutsFormation:Instituts de formation` },
  ];

export interface Filiere {
  id: number;
  etablissement_id: number;
  libelle: string;
  etablissement?: Etablissement;
}

/** Tous les choix possibles du formulaire « Mon parcours » (`GET /api/referentiel`). */
export interface Referentiel {
  cycles: Cycle[];
  series: Serie[];
  etablissements: Etablissement[];
  filieres: Filiere[];
  /** Années proposées (précédente, courante, suivante), ex. « 2026-2027 ». */
  annees_scolaires: string[];
  annee_courante: string;
}

/** Valeurs envoyées à `PUT /api/moi/parcours`. */
export interface ChoixParcours {
  niveau_id: number;
  serie_id: number | null;
  filiere_id: number | null;
  semestre: number | null;
  annee_scolaire: string;
}

/** Parcours enregistré (`GET /api/moi/parcours`). */
export interface Parcours extends Omit<ChoixParcours, 'annee_scolaire'> {
  /** Null seulement pour un parcours enregistré avant l'ajout de l'année. */
  annee_scolaire: string | null;
  niveau: Niveau & { cycle: { id: number; code: CodeCycle; libelle: string } };
  serie: Serie | null;
  filiere: (Filiere & { etablissement: Etablissement }) | null;
}

/** Unité d'enseignement (UE) du supérieur, qui regroupe des modules. */
export interface UniteEnseignement {
  id: number;
  code: string | null;
  libelle: string;
  credits: number | null;
  ordre: number;
}

/** Ex. « UE1 – Mathématiques fondamentales ». */
export function intituleUe(ue: UniteEnseignement): string {
  return ue.code ? `${ue.code} – ${ue.libelle}` : ue.libelle;
}

/** Une matière du catalogue de l'apprenant. */
export interface MatiereCatalogue {
  id: number;
  matiere_id: number;
  libelle: string;
  credits: number | null;
  /** Supérieur : l'UE qui regroupe ce module, ou null. */
  ue: UniteEnseignement | null;
  /** Lycée : code de la série si la matière lui est propre, null si commune. */
  serie: string | null;
  /** Supérieur : vrai si propre à sa filière, faux si contenu général. */
  specifique_filiere: boolean;
  nombre_chapitres: number;
  /** Leçons publiées de la matière. */
  nombre_lecons: number;
  lecons_terminees: number;
  /** Leçons fermées à cet apprenant (Premium). */
  lecons_premium: number;
  nombre_videos: number;
  nombre_documents: number;
  score: number | null;
  maitrise: Maitrise;
  /** Leçon à ouvrir depuis la carte, ou null si tout ce qui est ouvert est terminé. */
  suite: { type: ProchaineLecon['type']; lecon_id: number; titre: string } | null;
  /** Date ISO de la dernière leçon ouverte dans ce cours, ou null. */
  derniere_consultation: string | null;
  /** Une leçon publiée ces 30 derniers jours. */
  nouveau: boolean;
}

/** Un parcours passé (`GET /api/moi/parcours/historique`). */
export interface ParcoursPasse {
  id: number;
  resume: string;
  annee_scolaire: string | null;
  /** Dates AAAA-MM-JJ. */
  du: string;
  au: string;
}

/** Leçon proposée en haut de « Mes cours ». */
export interface ProchaineLecon {
  type: 'commencer' | 'reprendre' | 'continuer';
  lecon_id: number;
  titre: string;
  matiere: string;
  chapitre: string;
}

export interface Catalogue {
  parcours: Parcours;
  prochaine_lecon: ProchaineLecon | null;
  matieres: MatiereCatalogue[];
  recommandations: Recommandation[];
}

/** Nom court d'un établissement : son sigle s'il en a un. */
export function nomCourt(etablissement: Etablissement): string {
  return etablissement.sigle || etablissement.nom;
}

/** Résumé lisible d'un parcours, ex. « Licence 1 · Informatique (UCAD) · Semestre 1 ». */
export function resumerParcours(parcours: Parcours): string {
  const morceaux = [parcours.niveau.libelle];

  if (parcours.serie) {
    morceaux.push(`Série ${parcours.serie.code}`);
  }
  if (parcours.niveau.cycle.code === 'superieur') {
    morceaux.push(
      parcours.filiere
        ? `${parcours.filiere.libelle} (${nomCourt(parcours.filiere.etablissement)})`
        : $localize`:@@parcours.contenusGeneraux:Contenus généraux`,
    );
  }
  if (parcours.semestre) {
    morceaux.push(`Semestre ${parcours.semestre}`);
  }
  if (parcours.annee_scolaire) {
    morceaux.push(parcours.annee_scolaire);
  }
  return morceaux.join(' · ');
}
