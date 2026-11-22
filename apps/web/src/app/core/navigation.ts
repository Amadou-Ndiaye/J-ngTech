import { IsActiveMatchOptions, Params } from '@angular/router';

/**
 * Liens du menu principal (et de la colonne « Apprendre » du pied de page).
 *
 * La page « À propos » viendra à l'étape 6 de la refonte : en attendant, le lien
 * mène à la section « Pourquoi JàngTech » de l'accueil. Il suffira alors de changer
 * `chemin` ici.
 */
export interface LienMenu {
  libelle: string;
  chemin: string;
  queryParams?: Params;
  fragment?: string;
  /** Quand le lien est marqué « page en cours » (trait jaune). */
  actif: IsActiveMatchOptions;
}

const EXACT: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'exact',
  fragment: 'exact',
  matrixParams: 'ignored',
};

/** Actif sur le bon chemin avec ces paramètres, quels que soient les filtres ajoutés. */
const AVEC_PARAMETRES: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'subset',
  fragment: 'ignored',
  matrixParams: 'ignored',
};

export const LIENS_MENU: readonly LienMenu[] = [
  { libelle: 'Accueil', chemin: '/', actif: EXACT },
  { libelle: 'Collège', chemin: '/college', actif: EXACT },
  { libelle: 'Lycée', chemin: '/lycee', actif: EXACT },
  { libelle: 'Université', chemin: '/universite', actif: EXACT },
  { libelle: 'Catalogue', chemin: '/cours', actif: AVEC_PARAMETRES },
  { libelle: 'À propos', chemin: '/', fragment: 'pourquoi', actif: EXACT },
];
