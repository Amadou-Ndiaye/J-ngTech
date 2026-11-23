import { ImageContenu } from '../../core/contenu/rendu-contenu';
import { Competence } from '../cours/competences';

/** Données des étapes 4 à 6 telles que renvoyées par l'API. */

export type Statut = 'demonstration' | 'relecture' | 'valide';
export type Maitrise = 'a_revoir' | 'en_cours' | 'maitrise' | null;

export interface LeconResume {
  id: number;
  titre: string;
  statut: Statut;
  premium: boolean;
  ouverte: boolean;
  etat: 'commencee' | 'terminee' | null;
  /** La leçon a une vidéo. */
  video: boolean;
  nombre_documents: number;
}

export interface ExerciceResume {
  id: number;
  titre: string;
  statut: Statut;
  premium: boolean;
  ouvert: boolean;
  score: number | null;
}

export interface ChapitreMatiere {
  id: number;
  titre: string;
  resume: string | null;
  /** Objectifs d'apprentissage du chapitre. */
  objectifs: string[];
  score: number | null;
  maitrise: Maitrise;
  lecons: LeconResume[];
  exercices: ExerciceResume[];
}

/** Sujet d'entraînement à l'examen (toujours Premium). */
export interface SujetResume {
  id: number;
  titre: string;
  duree_minutes: number | null;
  statut: Statut;
  ouvert: boolean;
}

export interface PageSujet {
  id: number;
  titre: string;
  /** « BFEM », « baccalauréat » ou « examens semestriels ». */
  examen: string;
  duree_minutes: number | null;
  enonce: string | null;
  enonce_pdf: { taille: number } | null;
  corrige: string | null;
  corrige_pdf: { taille: number } | null;
  statut: Statut;
  source: string | null;
  matiere: { programme_id: number; libelle: string; niveau: string };
}

export interface PageMatiere {
  id: number;
  matiere: string;
  niveau: string;
  semestre: number | null;
  credits: number | null;
  /** Supérieur : intitulé de l'UE, ex. « UE1 – Mathématiques fondamentales ». */
  ue?: string | null;
  premium_actif: boolean;
  competences: Competence[];
  examen: string;
  sujets: SujetResume[];
  score: number | null;
  maitrise: Maitrise;
  chapitres: ChapitreMatiere[];
}

export interface DocumentLecon {
  id: number;
  titre: string;
  /** Taille en octets. */
  taille: number;
}

export interface PageLecon {
  id: number;
  titre: string;
  contenu: string;
  video_youtube_id: string | null;
  documents: DocumentLecon[];
  images: ImageContenu[];
  statut: Statut;
  source: string | null;
  premium: boolean;
  terminee: boolean;
  chapitre: { id: number; titre: string };
  matiere: { programme_id: number; libelle: string; niveau: string };
  precedente_id: number | null;
  suivante_id: number | null;
}

export interface QuestionExercice {
  id: number;
  enonce: string;
  choix: string[];
}

export interface PageExercice {
  id: number;
  titre: string;
  statut: Statut;
  source: string | null;
  chapitre: { id: number; titre: string };
  matiere: { programme_id: number; libelle: string };
  dernier_score: number | null;
  questions: QuestionExercice[];
}

export interface Correction {
  question_id: number;
  reponse: number | null;
  bonne_reponse: number;
  correcte: boolean;
  explication: string | null;
}

export interface ResultatExercice {
  score: number;
  bonnes: number;
  total: number;
  maitrise: Maitrise;
  corriges_detailles: boolean;
  corrections: Correction[];
}

export interface Recommandation {
  type: 'revoir_chapitre' | 'refaire_exercice' | 'chapitre_suivant' | 'reprendre_lecon';
  titre: string;
  raison: string;
  lien: { page: 'lecon' | 'exercice' | 'matiere'; id: number };
}

const LIBELLES_MAITRISE: Record<Exclude<Maitrise, null>, string> = {
  a_revoir: 'Quiz : à revoir',
  en_cours: $localize`:@@apprentissage.quizCours:Quiz : en cours`,
  maitrise: 'Quiz : maîtrisé',
};

/** Niveau de maîtrise, calculé d'après les scores aux quiz (pas d'après les leçons lues). */
export function libelleMaitrise(maitrise: Maitrise): string {
  return maitrise
    ? LIBELLES_MAITRISE[maitrise]
    : $localize`:@@apprentissage.aucunQuizFait:Aucun quiz fait`;
}

const LIBELLES_STATUT: Record<Statut, string> = {
  demonstration: $localize`:@@apprentissage.demonstration:Démonstration`,
  relecture: $localize`:@@apprentissage.relecture:En relecture`,
  valide: $localize`:@@apprentissage.valide:Validé`,
};

export function libelleStatut(statut: Statut): string {
  return LIBELLES_STATUT[statut];
}

/** Adresse de la page visée par une recommandation. */
export function lienRecommandation(reco: Recommandation): string {
  const pages = { lecon: 'lecons', exercice: 'exercices', matiere: 'matieres' } as const;
  return `/${pages[reco.lien.page]}/${reco.lien.id}`;
}
