/**
 * Liens du menu principal.
 *
 * Les pages Collège, Lycée, Université, Catalogue et À propos seront créées aux
 * étapes 3 à 6 de la refonte. En attendant, leurs liens mènent à la section
 * correspondante de la page d'accueil (`fragment`). Quand une page existera,
 * il suffira de changer `chemin` et de retirer `fragment` ici.
 */
export interface LienMenu {
  libelle: string;
  chemin: string;
  fragment?: string;
  /** Vrai seulement pour l'accueil : le lien n'est « actif » que sur « / » exactement. */
  exact?: boolean;
}

export const LIENS_MENU: readonly LienMenu[] = [
  { libelle: 'Accueil', chemin: '/', exact: true },
  { libelle: 'Collège', chemin: '/', fragment: 'niveaux' },
  { libelle: 'Lycée', chemin: '/', fragment: 'niveaux' },
  { libelle: 'Université', chemin: '/', fragment: 'niveaux' },
  { libelle: 'Catalogue', chemin: '/', fragment: 'cours' },
  { libelle: 'À propos', chemin: '/', fragment: 'pourquoi' },
];
