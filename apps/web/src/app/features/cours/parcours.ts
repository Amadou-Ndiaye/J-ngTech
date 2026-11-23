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
  /** Photo dans public/images (800 × 440) : voir docs/photos.md pour la changer. */
  image: string;
}

export const PARCOURS: readonly Parcours[] = [
  {
    slug: 'college',
    code: 'moyen',
    numero: '01',
    nom: $localize`:@@parcours.enseignementMoyen:Enseignement moyen`,
    cycle: $localize`:@@parcours.college:Collège`,
    titreCours: $localize`:@@parcours.coursCollege:Les cours du collège`,
    description: $localize`:@@parcours.basesSolides6e3e:Les bases solides de la 6e à la 3e, chapitre par chapitre.`,
    presentation: $localize`:@@parcours.6e3eLeconsClaires:De la 6e à la 3e, des leçons claires et des exercices corrigés pour bien comprendre chaque chapitre et préparer le BFEM sereinement.`,
    classes: ['6e', '5e', '4e', '3e'],
    examen: $localize`:@@parcours.preparationBfem:Préparation au BFEM`,
    points: [
      {
        titre: $localize`:@@parcours.basesPasPas:Les bases, pas à pas`,
        texte: $localize`:@@parcours.chaqueChapitreExpliqueSimplement:Chaque chapitre expliqué simplement.`,
      },
      {
        titre: $localize`:@@parcours.exercicesCorriges:Exercices corrigés`,
        texte: $localize`:@@parcours.noteToutSuiteAvec:Votre note tout de suite, avec les explications.`,
      },
      {
        titre: $localize`:@@parcours.objectifBfem:Objectif BFEM`,
        texte: $localize`:@@parcours.savoirQuelsChapitresRevoir:Savoir quels chapitres revoir avant l’examen.`,
      },
    ],
    image: 'images/college.webp',
  },
  {
    slug: 'lycee',
    code: 'secondaire',
    numero: '02',
    nom: $localize`:@@parcours.enseignementSecondaire:Enseignement secondaire`,
    cycle: $localize`:@@parcours.lycee:Lycée`,
    titreCours: $localize`:@@parcours.coursLycee:Les cours du lycée`,
    description: $localize`:@@parcours.coursAdaptesClasseSerie:Des cours adaptés à votre classe et à votre série.`,
    presentation: $localize`:@@parcours.secondeTerminaleCoursOrganises:De la Seconde à la Terminale, des cours organisés selon votre classe et votre série, pour progresser toute l’année et préparer le baccalauréat.`,
    classes: [
      $localize`:@@parcours.seconde:Seconde`,
      $localize`:@@parcours.premiere:Première`,
      $localize`:@@parcours.terminale:Terminale`,
    ],
    examen: $localize`:@@parcours.preparationBaccalaureat:Préparation au baccalauréat`,
    points: [
      {
        titre: $localize`:@@parcours.selonSerie:Selon votre série`,
        texte: $localize`:@@parcours.matieresClasseSerie:Les matières de votre classe et de votre série.`,
      },
      {
        titre: $localize`:@@parcours.entrainementRegulier:Entraînement régulier`,
        texte: $localize`:@@parcours.quizCorrigesChaqueChapitre:Des quiz corrigés pour chaque chapitre.`,
      },
      {
        titre: $localize`:@@parcours.objectifBac:Objectif bac`,
        texte: $localize`:@@parcours.suivreSaMaitriseChapitre:Suivre sa maîtrise chapitre par chapitre.`,
      },
    ],
    image: 'images/lycee.webp',
  },
  {
    slug: 'universite',
    code: 'superieur',
    numero: '03',
    nom: $localize`:@@parcours.enseignementSuperieur:Enseignement supérieur`,
    cycle: $localize`:@@parcours.universite:Université`,
    titreCours: $localize`:@@parcours.coursUniversite:Les cours de l’université`,
    description: $localize`:@@parcours.selonEtablissementFiliereSemestre:Selon votre établissement, votre filière et votre semestre.`,
    presentation: $localize`:@@parcours.licence1Master2:De la Licence 1 au Master 2, des cours organisés par semestre, selon votre établissement et votre filière, dans le système LMD.`,
    classes: ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2'],
    examen: $localize`:@@parcours.systemeLmd:Système LMD`,
    points: [
      {
        titre: $localize`:@@parcours.semestre:Par semestre`,
        texte: $localize`:@@parcours.unitesSemestreBienRangees:Les unités de votre semestre, bien rangées.`,
      },
      {
        titre: $localize`:@@parcours.selonFiliere:Selon votre filière`,
        texte: $localize`:@@parcours.contenuEtablissement:Le contenu de votre établissement.`,
      },
      {
        titre: $localize`:@@parcours.rythme:À votre rythme`,
        texte: $localize`:@@parcours.revisezQuandVousVoulez:Révisez quand vous voulez, sur votre téléphone.`,
      },
    ],
    image: 'images/universite.webp',
  },
];
