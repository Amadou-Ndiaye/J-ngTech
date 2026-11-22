import { IsActiveMatchOptions, Params } from '@angular/router';

/**
 * Liens du menu principal (et de la colonne « Apprendre » du pied de page).
 *
 * Collège, Lycée et Université mènent pour l'instant au catalogue filtré sur leur
 * cycle ; leurs pages dédiées viendront à l'étape 4 de la refonte, et la page
 * « À propos » à l'étape 6. Il suffira alors de changer `chemin` ici.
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
  { libelle: 'Collège', chemin: '/cours', queryParams: { cycle: 'moyen' }, actif: AVEC_PARAMETRES },
  {
    libelle: 'Lycée',
    chemin: '/cours',
    queryParams: { cycle: 'secondaire' },
    actif: AVEC_PARAMETRES,
  },
  {
    libelle: 'Université',
    chemin: '/cours',
    queryParams: { cycle: 'superieur' },
    actif: AVEC_PARAMETRES,
  },
  { libelle: 'Catalogue', chemin: '/cours', actif: { ...AVEC_PARAMETRES, queryParams: 'exact' } },
  { libelle: 'À propos', chemin: '/', fragment: 'pourquoi', actif: EXACT },
];
