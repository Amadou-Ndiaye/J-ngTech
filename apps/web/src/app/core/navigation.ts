import { IsActiveMatchOptions, Params } from '@angular/router';

/**
 * Liens du menu principal (et de la colonne « Apprendre » du pied de page).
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
  { libelle: $localize`:@@menu.accueil:Accueil`, chemin: '/', actif: EXACT },
  { libelle: $localize`:@@menu.college:Collège`, chemin: '/college', actif: EXACT },
  { libelle: $localize`:@@menu.lycee:Lycée`, chemin: '/lycee', actif: EXACT },
  { libelle: $localize`:@@menu.universite:Université`, chemin: '/universite', actif: EXACT },
  { libelle: $localize`:@@menu.catalogue:Catalogue`, chemin: '/cours', actif: AVEC_PARAMETRES },
  { libelle: $localize`:@@menu.aPropos:À propos`, chemin: '/a-propos', actif: AVEC_PARAMETRES },
];
