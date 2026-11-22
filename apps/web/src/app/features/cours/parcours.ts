import { CodeCycle } from './cours';

/**
 * Les trois parcours de JàngTech : moyen (collège), secondaire (lycée), supérieur (université).
 * Utilisés par la section « Nos parcours » de l'accueil et par les pages /college, /lycee, /universite.
 * Les classes reprennent les libellés des niveaux de la base (StructureSeeder).
 */
export interface Parcours {
  /** Adresse de la page : /college, /lycee, /universite. */
  slug: 'college' | 'lycee' | 'universite';
  code: CodeCycle;
  numero: string;
  /** Ex. « Enseignement moyen ». */
  nom: string;
  /** Ex. « Collège ». */
  cycle: string;
  /** Titre de la liste des cours sur la page du parcours. */
  titreCours: string;
  /** Une phrase, pour les cartes de l'accueil. */
  description: string;
  /** Présentation plus longue, en haut de la page du parcours. */
  presentation: string;
  classes: readonly string[];
  examen: string;
  /** Points forts propres au parcours. */
  points: readonly { titre: string; texte: string }[];
  /** Fichier de public/images, à remplacer par une photo (400 × 220). */
  image: string;
}

export const PARCOURS: readonly Parcours[] = [
  {
    slug: 'college',
    code: 'moyen',
    numero: '01',
    nom: 'Enseignement moyen',
    cycle: 'Collège',
    titreCours: 'Les cours du collège',
    description: 'Les bases solides de la 6e à la 3e, chapitre par chapitre.',
    presentation:
      'De la 6e à la 3e, des leçons claires et des exercices corrigés pour bien comprendre chaque chapitre et préparer le BFEM sereinement.',
    classes: ['6e', '5e', '4e', '3e'],
    examen: 'Préparation au BFEM',
    points: [
      { titre: 'Les bases, pas à pas', texte: 'Chaque chapitre expliqué simplement.' },
      { titre: 'Exercices corrigés', texte: 'Votre note tout de suite, avec les explications.' },
      { titre: 'Objectif BFEM', texte: 'Savoir quels chapitres revoir avant l’examen.' },
    ],
    image: 'images/college.svg',
  },
  {
    slug: 'lycee',
    code: 'secondaire',
    numero: '02',
    nom: 'Enseignement secondaire',
    cycle: 'Lycée',
    titreCours: 'Les cours du lycée',
    description: 'Des cours adaptés à votre classe et à votre série.',
    presentation:
      'De la Seconde à la Terminale, des cours organisés selon votre classe et votre série, pour progresser toute l’année et préparer le baccalauréat.',
    classes: ['Seconde', 'Première', 'Terminale'],
    examen: 'Préparation au baccalauréat',
    points: [
      { titre: 'Selon votre série', texte: 'Les matières de votre classe et de votre série.' },
      { titre: 'Entraînement régulier', texte: 'Des quiz corrigés pour chaque chapitre.' },
      { titre: 'Objectif bac', texte: 'Suivre sa maîtrise chapitre par chapitre.' },
    ],
    image: 'images/lycee.svg',
  },
  {
    slug: 'universite',
    code: 'superieur',
    numero: '03',
    nom: 'Enseignement supérieur',
    cycle: 'Université',
    titreCours: 'Les cours de l’université',
    description: 'Selon votre établissement, votre filière et votre semestre.',
    presentation:
      'De la Licence 1 au Master 2, des cours organisés par semestre, selon votre établissement et votre filière, dans le système LMD.',
    classes: ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2'],
    examen: 'Système LMD',
    points: [
      { titre: 'Par semestre', texte: 'Les unités de votre semestre, bien rangées.' },
      { titre: 'Selon votre filière', texte: 'Le contenu de votre établissement.' },
      { titre: 'À votre rythme', texte: 'Révisez quand vous voulez, sur votre téléphone.' },
    ],
    image: 'images/universite.svg',
  },
];
