/**
 * Description d'une page d'administration « liste + formulaire ».
 *
 * Le composant générique PageRessource lit cette configuration pour afficher
 * le tableau, construire le formulaire et appeler la bonne adresse de l'API.
 */

/** Un élément renvoyé par l'API d'administration (matière, niveau…). */
export type ElementAdmin = { id: number } & Record<string, unknown>;

/** Un choix possible dans une liste déroulante. */
export interface OptionChoix {
  valeur: number | string;
  libelle: string;
  /** L'élément complet, pour les règles d'affichage (ex. le cycle d'un niveau). */
  donnees?: ElementAdmin;
}

/** D'où viennent les choix d'une liste déroulante. */
export type SourceOptions =
  | { statique: OptionChoix[] }
  | { endpoint: string; libelle: (element: ElementAdmin) => string };

/** Valeurs actuelles du formulaire et choix chargés, pour décider d'afficher un champ. */
export type ConditionAffichage = (
  valeurs: Record<string, unknown>,
  options: Record<string, OptionChoix[]>,
) => boolean;

export interface ChampAdmin {
  cle: string;
  libelle: string;
  /**
   * « fichier » : envoyé en multipart. Obligatoire à l'ajout seulement (s'il est « obligatoire ») ;
   * à la modification, laisser vide garde le fichier actuel.
   */
  type: 'texte' | 'texte-long' | 'nombre' | 'choix' | 'case' | 'date' | 'fichier';
  /** Types de fichier acceptés (attribut « accept »), ex. « application/pdf ». */
  accepte?: string;
  /** Hauteur d'un champ « texte-long », en lignes. */
  lignes?: number;
  obligatoire?: boolean;
  aide?: string;
  min?: number;
  max?: number;
  options?: SourceOptions;
  /** Champ affiché seulement si la condition est vraie (sinon envoyé vide). */
  visibleSi?: ConditionAffichage;
}

export interface ColonneAdmin {
  libelle: string;
  valeur: (element: ElementAdmin) => string;
}

export interface ConfigRessource {
  /** Titre de la page, au pluriel (ex. « Matières »). */
  titre: string;
  /** Nom d'un élément, au singulier (ex. « matière »). */
  singulier: string;
  /** Adresse sous /api/admin/ (ex. « matieres »). */
  endpoint: string;
  /** Explication affichée sous le titre. */
  description?: string;
  colonnes: ColonneAdmin[];
  champs: ChampAdmin[];
  /** Pas de bouton « Ajouter » (ex. les réglages, les utilisateurs). */
  sansAjout?: boolean;
  /** Pas de bouton « Supprimer ». */
  sansSuppression?: boolean;
  /** Texte qui désigne un élément (confirmation de suppression, boutons). */
  nomElement: (element: ElementAdmin) => string;
}

/** Lit une propriété imbriquée sans planter si elle est absente : texte(e, 'cycle', 'libelle'). */
export function texte(element: unknown, ...chemin: string[]): string {
  let valeur: unknown = element;
  for (const cle of chemin) {
    valeur = (valeur as Record<string, unknown> | null | undefined)?.[cle];
  }
  return valeur === null || valeur === undefined ? '' : String(valeur);
}
