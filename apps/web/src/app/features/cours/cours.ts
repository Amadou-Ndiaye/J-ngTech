/**
 * Cours de la vitrine publique (accueil et catalogue).
 * Réponses de `GET /api/cours` (6 cours) et `GET /api/cours/catalogue` (tous).
 */
export type CodeCycle = 'moyen' | 'secondaire' | 'superieur';

export interface CoursPublic {
  id: number;
  matiere: string;
  niveau: string;
  serie: string | null;
  semestre: number | null;
  cycle: CodeCycle;
  chapitres: number;
  lecons: number;
  exercices: number;
  /** Seulement dans le catalogue : leçons ouvertes en version gratuite. */
  lecons_gratuites?: number;
}

/** Les trois cycles, dans l'ordre d'affichage. */
export const CYCLES: readonly { code: CodeCycle; nom: string }[] = [
  { code: 'moyen', nom: $localize`:@@cours.college:Collège` },
  { code: 'secondaire', nom: $localize`:@@cours.lycee:Lycée` },
  { code: 'superieur', nom: $localize`:@@cours.universite:Université` },
];

const NOMS_CYCLES = Object.fromEntries(CYCLES.map((c) => [c.code, c.nom])) as Record<
  CodeCycle,
  string
>;

/** Photo de chaque cycle (public/images, 800 × 440) : voir docs/photos.md pour la changer. */
export const IMAGES: Record<CodeCycle, string> = {
  moyen: 'images/college.webp',
  secondaire: 'images/lycee.webp',
  superieur: 'images/universite.webp',
};

export function pluriel(n: number, mot: string): string {
  return `${n} ${mot}${n > 1 ? 's' : ''}`;
}

/** Ce qu'affiche une carte de cours. */
export interface CarteCoursVue {
  id: number;
  matiere: string;
  niveau: string;
  precision: string;
  image: string;
  infos: readonly string[];
  /** « Gratuit », « Premium » ou rien (accueil : information non fournie). */
  acces: 'gratuit' | 'premium' | null;
  /** Ex. « 2 leçons gratuites sur 5 » (catalogue seulement). */
  detailAcces: string | null;
}

export function versCarte(c: CoursPublic): CarteCoursVue {
  const gratuites = c.lecons_gratuites;
  const acces = gratuites === undefined ? null : gratuites >= c.lecons ? 'gratuit' : 'premium';
  return {
    id: c.id,
    matiere: c.matiere,
    niveau: c.serie ? `${c.niveau} ${c.serie}` : c.niveau,
    precision: c.semestre
      ? `${NOMS_CYCLES[c.cycle]} · Semestre ${c.semestre}`
      : NOMS_CYCLES[c.cycle],
    image: IMAGES[c.cycle],
    infos: [
      pluriel(c.chapitres, 'chapitre'),
      pluriel(c.lecons, 'leçon'),
      pluriel(c.exercices, 'exercice'),
    ],
    acces,
    detailAcces:
      acces === 'premium'
        ? `${leconsGratuites(gratuites ?? 0)} sur ${c.lecons}`
        : acces === 'gratuit'
          ? $localize`:@@cours.toutesLeconsSontGratuites:Toutes les leçons sont gratuites`
          : null,
  };
}

function leconsGratuites(n: number): string {
  const s = n > 1 ? 's' : '';
  return `${n} leçon${s} gratuite${s}`;
}
