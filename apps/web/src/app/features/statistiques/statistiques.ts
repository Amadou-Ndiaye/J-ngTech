import { Maitrise } from '../apprentissage/apprentissage';

/** Statistiques détaillées (Premium) telles que renvoyées par GET /api/moi/statistiques. */
export interface MesStatistiques {
  resume: {
    lecons_terminees: number;
    quiz_faits: number;
    essais: number;
    score_moyen: number | null;
    jours_actifs_30: number;
  };
  /** Les 8 dernières semaines, de la plus ancienne à la semaine en cours. */
  semaines: { debut: string; lecons: number; essais: number }[];
  matieres: {
    id: number;
    libelle: string;
    score: number | null;
    maitrise: Maitrise;
    lecons_terminees: number;
    nombre_lecons: number;
    quiz_faits: number;
    nombre_quiz: number;
    chapitres: { maitrise: number; en_cours: number; a_revoir: number; non_commence: number };
  }[];
  /** Quiz faits plusieurs fois, les plus récents d'abord. */
  evolution: {
    exercice_id: number;
    titre: string;
    essais: number;
    premier: number;
    dernier: number;
    meilleur: number;
  }[];
}

const MOIS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

/** « 2026-11-23 » → « 23 nov. ». */
export function jourCourt(date: string): string {
  const [, mois, jour] = date.split('-').map(Number);
  return `${jour} ${MOIS[mois - 1]}`;
}

/** Écart entre deux scores : « +50 points », « −10 points », « stable ». */
export function ecart(premier: number, dernier: number): string {
  const difference = dernier - premier;
  if (difference === 0) {
    return 'stable';
  }
  const points = Math.abs(difference) === 1 ? 'point' : 'points';
  return `${difference > 0 ? '+' : '−'}${Math.abs(difference)} ${points}`;
}
