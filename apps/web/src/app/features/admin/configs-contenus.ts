import { tailleLisible } from '../../core/format/taille';
import {
  ChampAdmin,
  ConfigRessource,
  ElementAdmin,
  OptionChoix,
  texte,
} from './ressource/ressource';

/*
 * Pages d'administration des étapes 4 à 7 : contenus, exercices, utilisateurs,
 * Premium et réglages. Elles réutilisent toutes le composant générique PageRessource.
 */

const STATUTS: OptionChoix[] = [
  { valeur: 'demonstration', libelle: 'Démonstration (non vérifié)' },
  { valeur: 'relecture', libelle: 'En relecture par un enseignant' },
  { valeur: 'valide', libelle: 'Validé (source obligatoire)' },
];

const libelleStatut = (valeur: string): string =>
  STATUTS.find((s) => s.valeur === valeur)?.libelle.split(' (')[0] ?? valeur;

/** « 3e · Mathématiques », « Terminale · Physique · Série S2 », « Licence 1 · … · S1 ». */
const libelleProgramme = (p: ElementAdmin): string =>
  [
    texte(p, 'niveau', 'libelle'),
    texte(p, 'matiere', 'libelle'),
    texte(p, 'serie', 'code') && `Série ${texte(p, 'serie', 'code')}`,
    texte(p, 'filiere', 'libelle'),
    texte(p, 'semestre') && `S${texte(p, 'semestre')}`,
  ]
    .filter(Boolean)
    .join(' · ');

const ouiNon = (valeur: unknown): string => (valeur ? 'Oui' : 'Non');

/** Champs communs aux leçons et aux exercices : statut honnête, source, accès, publication. */
const CHAMPS_STATUT: ChampAdmin[] = [
  {
    cle: 'statut',
    libelle: 'Statut',
    type: 'choix',
    obligatoire: true,
    options: { statique: STATUTS },
    aide: "Un contenu n'est « validé » qu'avec une source vérifiable et une relecture pédagogique.",
  },
  {
    cle: 'source',
    libelle: 'Source de référence',
    type: 'texte',
    aide: 'Ex. programme officiel, manuel, référentiel de l’établissement (avec la page).',
  },
  {
    cle: 'premium',
    libelle: 'Réservé au Premium',
    type: 'case',
    aide: 'Sinon : gratuit, dans la limite réglée pour la version gratuite.',
  },
  { cle: 'publie', libelle: 'Publié (visible par les apprenants)', type: 'case' },
];

const CHOIX_CHAPITRE: ChampAdmin = {
  cle: 'chapitre_id',
  libelle: 'Chapitre',
  type: 'choix',
  obligatoire: true,
  options: {
    endpoint: 'chapitres',
    libelle: (c) => `${texte(c, 'programme')} · ${texte(c, 'titre')}`,
  },
};

const ORDRE: ChampAdmin = {
  cle: 'ordre',
  libelle: "Ordre d'affichage",
  type: 'nombre',
  obligatoire: true,
  min: 1,
  max: 500,
};

export const CHAPITRES: ConfigRessource = {
  titre: 'Chapitres',
  singulier: 'chapitre',
  endpoint: 'chapitres',
  description: 'Un chapitre appartient à une ligne du programme (une matière à un niveau).',
  nomElement: (c) => texte(c, 'titre'),
  colonnes: [
    { libelle: 'Programme', valeur: (c) => texte(c, 'programme') },
    { libelle: 'Ordre', valeur: (c) => texte(c, 'ordre') },
    { libelle: 'Chapitre', valeur: (c) => texte(c, 'titre') },
  ],
  champs: [
    {
      cle: 'programme_id',
      libelle: 'Ligne du programme',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'programmes',
        libelle: libelleProgramme,
      },
    },
    { cle: 'titre', libelle: 'Titre', type: 'texte', obligatoire: true },
    ORDRE,
    { cle: 'resume', libelle: 'Résumé', type: 'texte-long', lignes: 3 },
    {
      cle: 'objectifs',
      libelle: 'Objectifs d’apprentissage',
      type: 'texte-long',
      lignes: 4,
      aide: 'Un objectif par ligne, ex. « Résoudre une équation du premier degré ». Affichés sous « À la fin de ce chapitre, vous saurez ».',
    },
  ],
};

export const LECONS: ConfigRessource = {
  titre: 'Leçons',
  singulier: 'leçon',
  endpoint: 'lecons',
  description:
    'Texte simple : « ## Titre », « - liste », « **gras** », « > encadré », formules entre $…$ (KaTeX). Ligne vide = nouveau paragraphe.',
  nomElement: (l) => texte(l, 'titre'),
  colonnes: [
    { libelle: 'Chapitre', valeur: (l) => texte(l, 'chapitre') },
    { libelle: 'Ordre', valeur: (l) => texte(l, 'ordre') },
    { libelle: 'Leçon', valeur: (l) => texte(l, 'titre') },
    { libelle: 'Statut', valeur: (l) => libelleStatut(texte(l, 'statut')) },
    { libelle: 'Premium', valeur: (l) => ouiNon(l['premium']) },
    { libelle: 'Publiée', valeur: (l) => ouiNon(l['publie']) },
  ],
  champs: [
    CHOIX_CHAPITRE,
    { cle: 'titre', libelle: 'Titre', type: 'texte', obligatoire: true },
    ORDRE,
    { cle: 'contenu', libelle: 'Contenu', type: 'texte-long', obligatoire: true, lignes: 14 },
    {
      cle: 'video_url',
      libelle: 'Vidéo YouTube',
      type: 'texte',
      aide: 'Collez le lien de la vidéo (publique ou « non répertoriée »), ex. https://www.youtube.com/watch?v=… Les PDF s’ajoutent dans la page « Documents PDF », les schémas dans la page « Images ».',
    },
    ...CHAMPS_STATUT,
  ],
};

export const TEMOIGNAGES: ConfigRessource = {
  titre: 'Témoignages',
  singulier: 'témoignage',
  endpoint: 'temoignages',
  description:
    'Vrais témoignages d’élèves, affichés sur l’accueil. Publication impossible sans l’accord écrit de la personne (et d’un parent ou tuteur pour un mineur). Gardez une trace de ces accords.',
  nomElement: (t) => `${texte(t, 'prenom')} (${texte(t, 'classe')})`,
  colonnes: [
    { libelle: 'Ordre', valeur: (t) => texte(t, 'ordre') },
    { libelle: 'Prénom', valeur: (t) => texte(t, 'prenom') },
    { libelle: 'Classe', valeur: (t) => texte(t, 'classe') },
    { libelle: 'Mineur', valeur: (t) => ouiNon(t['est_mineur']) },
    { libelle: 'Publié', valeur: (t) => ouiNon(t['publie']) },
  ],
  champs: [
    {
      cle: 'prenom',
      libelle: 'Prénom',
      type: 'texte',
      obligatoire: true,
      aide: 'Le prénom seulement, jamais le nom de famille.',
    },
    {
      cle: 'classe',
      libelle: 'Classe',
      type: 'texte',
      obligatoire: true,
      aide: 'Ex. « 3e », « Terminale S2 », « Licence 1 ».',
    },
    {
      cle: 'texte',
      libelle: 'Témoignage',
      type: 'texte-long',
      obligatoire: true,
      lignes: 4,
      aide: 'Les mots de la personne, sans les modifier (500 caractères au maximum).',
    },
    ORDRE,
    { cle: 'est_mineur', libelle: 'La personne est mineure', type: 'case' },
    {
      cle: 'accord_personne',
      libelle: 'La personne a donné son accord écrit',
      type: 'case',
    },
    {
      cle: 'accord_parental',
      libelle: 'Un parent ou tuteur a donné son accord écrit',
      type: 'case',
      visibleSi: (valeurs) => valeurs['est_mineur'] === true,
    },
    { cle: 'publie', libelle: 'Publié (visible sur l’accueil)', type: 'case' },
  ],
};

export const QUESTIONS_FREQUENTES: ConfigRessource = {
  titre: 'Questions fréquentes',
  singulier: 'question fréquente',
  endpoint: 'questions-frequentes',
  description:
    'Questions de la page publique « Questions fréquentes ». Décochez « Publiée » pour masquer une question sans la supprimer.',
  nomElement: (q) => texte(q, 'question').slice(0, 60),
  colonnes: [
    { libelle: 'Ordre', valeur: (q) => texte(q, 'ordre') },
    { libelle: 'Question', valeur: (q) => texte(q, 'question') },
    { libelle: 'Publiée', valeur: (q) => ouiNon(q['publie']) },
  ],
  champs: [
    { cle: 'question', libelle: 'Question', type: 'texte', obligatoire: true },
    {
      cle: 'reponse',
      libelle: 'Réponse',
      type: 'texte-long',
      obligatoire: true,
      lignes: 5,
      aide: 'Texte simple. Un retour à la ligne est conservé.',
    },
    ORDRE,
    { cle: 'publie', libelle: 'Publiée (visible sur le site)', type: 'case' },
  ],
};

export const DOCUMENTS: ConfigRessource = {
  titre: 'Documents PDF',
  singulier: 'document',
  endpoint: 'documents',
  description:
    'Fiches, sujets ou corrigés en PDF (10 Mo au maximum), rattachés à une leçon. Ils sont gratuits ou Premium comme leur leçon.',
  nomElement: (d) => texte(d, 'titre'),
  colonnes: [
    { libelle: 'Leçon', valeur: (d) => texte(d, 'lecon') },
    { libelle: 'Ordre', valeur: (d) => texte(d, 'ordre') },
    { libelle: 'Document', valeur: (d) => texte(d, 'titre') },
    { libelle: 'Taille', valeur: (d) => tailleLisible(Number(d['taille'] ?? 0)) },
  ],
  champs: [
    {
      cle: 'lecon_id',
      libelle: 'Leçon',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'lecons',
        libelle: (l) => `${texte(l, 'chapitre')} · ${texte(l, 'titre')}`,
      },
    },
    {
      cle: 'titre',
      libelle: 'Titre',
      type: 'texte',
      obligatoire: true,
      aide: 'Ex. « Fiche de révision », « Sujet BFEM 2024 », « Corrigé ».',
    },
    ORDRE,
    {
      cle: 'fichier',
      libelle: 'Fichier PDF',
      type: 'fichier',
      accepte: 'application/pdf,.pdf',
      obligatoire: true,
      aide: 'À la modification, laissez vide pour garder le fichier actuel.',
    },
  ],
};

export const IMAGES: ConfigRessource = {
  titre: 'Images',
  singulier: 'image',
  endpoint: 'images',
  description:
    'Schémas et images légers d’une leçon (JPG, PNG ou WebP, 300 Ko au maximum). Pour placer une image, collez son code (ex. [[image 12]]) seul sur une ligne du texte de la leçon ; sinon elle s’affiche à la fin de la leçon.',
  nomElement: (d) => texte(d, 'description'),
  colonnes: [
    { libelle: 'Leçon', valeur: (d) => texte(d, 'lecon') },
    { libelle: 'Code à coller', valeur: (d) => texte(d, 'code') },
    { libelle: 'Description', valeur: (d) => texte(d, 'description') },
    {
      libelle: 'Taille',
      valeur: (d) =>
        `${texte(d, 'largeur')} × ${texte(d, 'hauteur')} px · ${tailleLisible(Number(d['taille'] ?? 0))}`,
    },
  ],
  champs: [
    {
      cle: 'lecon_id',
      libelle: 'Leçon',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'lecons',
        libelle: (l) => `${texte(l, 'chapitre')} · ${texte(l, 'titre')}`,
      },
    },
    {
      cle: 'description',
      libelle: 'Description de l’image',
      type: 'texte',
      obligatoire: true,
      aide: 'Lue aux élèves qui ne voient pas l’image. Ex. « Triangle ABC rectangle en A, AB = 3 cm, AC = 4 cm ».',
    },
    {
      cle: 'legende',
      libelle: 'Légende (facultatif)',
      type: 'texte',
      aide: 'Affichée sous l’image. Ex. « Figure 1 ».',
    },
    {
      cle: 'fichier',
      libelle: 'Image',
      type: 'fichier',
      accepte: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
      obligatoire: true,
      aide: 'JPG, PNG ou WebP, 300 Ko au maximum. À la modification, laissez vide pour garder l’image actuelle.',
    },
  ],
};

const PDF_SUJET = {
  type: 'fichier',
  accepte: 'application/pdf,.pdf',
  aide: 'PDF de 10 Mo au maximum. À la modification, laissez vide pour garder le fichier actuel.',
} as const;

export const COMPETENCES: ConfigRessource = {
  titre: 'Compétences',
  singulier: 'compétence',
  endpoint: 'competences',
  description:
    'Compétences visées par une matière à un niveau, affichées sur la page du cours. Reprenez-les du programme officiel ou du référentiel de l’établissement, et indiquez la source.',
  nomElement: (c) => texte(c, 'libelle'),
  colonnes: [
    { libelle: 'Matière', valeur: (c) => texte(c, 'programme') },
    { libelle: 'Ordre', valeur: (c) => texte(c, 'ordre') },
    { libelle: 'Code', valeur: (c) => texte(c, 'code') },
    { libelle: 'Compétence', valeur: (c) => texte(c, 'libelle') },
  ],
  champs: [
    {
      cle: 'programme_id',
      libelle: 'Matière du programme',
      type: 'choix',
      obligatoire: true,
      options: { endpoint: 'programmes', libelle: libelleProgramme },
    },
    { cle: 'code', libelle: 'Code', type: 'texte', aide: 'Facultatif, ex. « C1 ».' },
    {
      cle: 'libelle',
      libelle: 'Compétence',
      type: 'texte-long',
      lignes: 2,
      obligatoire: true,
      aide: 'Ex. « Résoudre des problèmes en utilisant les équations ».',
    },
    {
      cle: 'source',
      libelle: 'Source de référence',
      type: 'texte',
      aide: 'Ex. programme officiel de 3e (avec la page).',
    },
    { ...ORDRE, min: 1, max: 99 },
  ],
};

export const SUJETS: ConfigRessource = {
  titre: 'Sujets d’examen',
  singulier: 'sujet',
  endpoint: 'sujets',
  description:
    'Sujets d’entraînement au BFEM, au baccalauréat ou aux examens semestriels, toujours réservés au Premium. L’énoncé (texte ou PDF) est obligatoire ; le corrigé ne s’affiche que lorsque l’élève le demande. N’utilisez que des sujets dont vous avez le droit de vous servir.',
  nomElement: (s) => texte(s, 'titre'),
  colonnes: [
    { libelle: 'Matière', valeur: (s) => texte(s, 'programme') },
    { libelle: 'Ordre', valeur: (s) => texte(s, 'ordre') },
    { libelle: 'Sujet', valeur: (s) => texte(s, 'titre') },
    {
      libelle: 'PDF',
      valeur: (s) =>
        [s['enonce_pdf_taille'] && 'énoncé', s['corrige_pdf_taille'] && 'corrigé']
          .filter(Boolean)
          .join(', ') || '—',
    },
    { libelle: 'Statut', valeur: (s) => libelleStatut(texte(s, 'statut')) },
    { libelle: 'Publié', valeur: (s) => ouiNon(s['publie']) },
  ],
  champs: [
    {
      cle: 'programme_id',
      libelle: 'Matière du programme',
      type: 'choix',
      obligatoire: true,
      options: { endpoint: 'programmes', libelle: libelleProgramme },
    },
    {
      cle: 'titre',
      libelle: 'Titre',
      type: 'texte',
      obligatoire: true,
      aide: 'Ex. « BFEM 2024 – Mathématiques », « Sujet type n° 1 ».',
    },
    ORDRE,
    {
      cle: 'duree_minutes',
      libelle: 'Durée de l’épreuve (en minutes)',
      type: 'nombre',
      min: 5,
      max: 600,
    },
    {
      cle: 'enonce',
      libelle: 'Énoncé (texte)',
      type: 'texte-long',
      lignes: 10,
      aide: 'Même écriture que les leçons (formules entre $…$). Facultatif si l’énoncé est en PDF.',
    },
    { cle: 'fichier_enonce', libelle: 'Énoncé (PDF)', ...PDF_SUJET },
    { cle: 'corrige', libelle: 'Corrigé (texte)', type: 'texte-long', lignes: 10 },
    { cle: 'fichier_corrige', libelle: 'Corrigé (PDF)', ...PDF_SUJET },
    ...CHAMPS_STATUT.filter((c) => c.cle !== 'premium'),
  ],
};

export const EXERCICES: ConfigRessource = {
  titre: 'Exercices',
  singulier: 'exercice',
  endpoint: 'exercices',
  description:
    'Un exercice est un quiz à choix multiples. Ajoutez ses questions dans la page « Questions ».',
  nomElement: (e) => texte(e, 'titre'),
  colonnes: [
    { libelle: 'Chapitre', valeur: (e) => texte(e, 'chapitre') },
    { libelle: 'Exercice', valeur: (e) => texte(e, 'titre') },
    { libelle: 'Questions', valeur: (e) => texte(e, 'nombre_questions') },
    { libelle: 'Statut', valeur: (e) => libelleStatut(texte(e, 'statut')) },
    { libelle: 'Premium', valeur: (e) => ouiNon(e['premium']) },
    { libelle: 'Publié', valeur: (e) => ouiNon(e['publie']) },
  ],
  champs: [
    CHOIX_CHAPITRE,
    { cle: 'titre', libelle: 'Titre', type: 'texte', obligatoire: true },
    ORDRE,
    ...CHAMPS_STATUT,
  ],
};

export const QUESTIONS: ConfigRessource = {
  titre: 'Questions',
  singulier: 'question',
  endpoint: 'questions',
  nomElement: (q) => texte(q, 'enonce').slice(0, 60),
  colonnes: [
    { libelle: 'Exercice', valeur: (q) => texte(q, 'exercice') },
    { libelle: 'N°', valeur: (q) => texte(q, 'ordre') },
    { libelle: 'Énoncé', valeur: (q) => texte(q, 'enonce') },
    { libelle: 'Bonne réponse', valeur: (q) => `Choix ${texte(q, 'bonne_reponse')}` },
  ],
  champs: [
    {
      cle: 'exercice_id',
      libelle: 'Exercice',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'exercices',
        libelle: (e) => `${texte(e, 'chapitre')} · ${texte(e, 'titre')}`,
      },
    },
    { ...ORDRE, max: 200 },
    { cle: 'enonce', libelle: 'Énoncé', type: 'texte-long', obligatoire: true, lignes: 3 },
    {
      cle: 'choix',
      libelle: 'Choix possibles',
      type: 'texte-long',
      obligatoire: true,
      lignes: 4,
      aide: 'Un choix par ligne (2 à 6 lignes).',
    },
    {
      cle: 'bonne_reponse',
      libelle: 'Numéro de la bonne réponse',
      type: 'nombre',
      obligatoire: true,
      min: 1,
      max: 6,
      aide: '1 pour la première ligne, 2 pour la deuxième…',
    },
    {
      cle: 'explication',
      libelle: 'Corrigé détaillé (Premium)',
      type: 'texte-long',
      lignes: 3,
    },
  ],
};

export const UTILISATEURS: ConfigRessource = {
  titre: 'Utilisateurs',
  singulier: 'utilisateur',
  endpoint: 'utilisateurs',
  description:
    'Mot de passe oublié : cliquez sur « Modifier », saisissez un nouveau mot de passe et transmettez-le à l’apprenant.',
  sansAjout: true,
  sansSuppression: true,
  nomElement: (u) => texte(u, 'nom_complet'),
  colonnes: [
    { libelle: 'Nom', valeur: (u) => texte(u, 'nom_complet') },
    // Téléphone, ou e-mail pour un compte créé sans téléphone.
    { libelle: 'Contact', valeur: (u) => texte(u, 'contact') },
    { libelle: 'Statut', valeur: (u) => (u['est_mineur'] ? 'Mineur' : 'Majeur') },
    { libelle: 'Parcours', valeur: (u) => texte(u, 'parcours') || '—' },
    { libelle: 'Premium jusqu’au', valeur: (u) => texte(u, 'premium_jusqu_au') || '—' },
    { libelle: 'Inscrit le', valeur: (u) => texte(u, 'inscrit_le') },
  ],
  champs: [
    {
      cle: 'nouveau_mot_de_passe',
      libelle: 'Nouveau mot de passe',
      type: 'texte',
      obligatoire: true,
      aide: 'Au moins 8 caractères, avec des lettres et des chiffres.',
    },
  ],
};

export const ABONNEMENTS: ConfigRessource = {
  titre: 'Premium',
  singulier: 'abonnement',
  endpoint: 'abonnements',
  description:
    'Après un paiement par mobile money, activez le Premium avec une date de début et de fin. Il s’arrête tout seul à la date de fin.',
  nomElement: (a) => texte(a, 'utilisateur'),
  colonnes: [
    { libelle: 'Apprenant', valeur: (a) => texte(a, 'utilisateur') },
    { libelle: 'Formule', valeur: (a) => texte(a, 'formule') },
    { libelle: 'Début', valeur: (a) => texte(a, 'debut') },
    { libelle: 'Fin', valeur: (a) => texte(a, 'fin') },
    { libelle: 'Actif', valeur: (a) => ouiNon(a['actif']) },
    { libelle: 'Note', valeur: (a) => texte(a, 'note') },
  ],
  champs: [
    {
      cle: 'user_id',
      libelle: 'Apprenant',
      type: 'choix',
      obligatoire: true,
      options: {
        endpoint: 'utilisateurs',
        libelle: (u) => `${texte(u, 'nom_complet')} (${texte(u, 'contact')})`,
      },
    },
    {
      cle: 'formule',
      libelle: 'Formule',
      type: 'choix',
      obligatoire: true,
      options: {
        statique: [
          { valeur: 'mensuelle', libelle: 'Mensuelle' },
          { valeur: 'annuelle', libelle: 'Annuelle' },
        ],
      },
    },
    { cle: 'debut', libelle: 'Date de début', type: 'date', obligatoire: true },
    { cle: 'fin', libelle: 'Date de fin (incluse)', type: 'date', obligatoire: true },
    {
      cle: 'note',
      libelle: 'Note',
      type: 'texte',
      aide: 'Ex. référence du paiement Wave ou Orange Money.',
    },
  ],
};

export const REGLAGES: ConfigRessource = {
  titre: 'Réglages',
  singulier: 'réglage',
  endpoint: 'reglages',
  description:
    'Seuils de maîtrise et limites de la version gratuite, modifiables sans toucher au code.',
  sansAjout: true,
  sansSuppression: true,
  nomElement: (r) => texte(r, 'libelle'),
  colonnes: [
    { libelle: 'Réglage', valeur: (r) => texte(r, 'libelle') },
    { libelle: 'Valeur', valeur: (r) => texte(r, 'valeur') },
  ],
  champs: [
    { cle: 'valeur', libelle: 'Valeur', type: 'nombre', obligatoire: true, min: 0, max: 100 },
  ],
};
