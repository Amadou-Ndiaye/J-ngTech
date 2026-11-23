import { HttpErrorResponse } from '@angular/common/http';

import { lireErreursApi } from '../../core/api/erreurs-api';

/** Ce qui empêche d'afficher un contenu : réservé au Premium, ou autre erreur. */
export interface ErreurContenu {
  premium: boolean;
  message: string;
}

export function lireErreurContenu(erreur: unknown): ErreurContenu {
  if (erreur instanceof HttpErrorResponse && erreur.status === 403 && erreur.error?.premium) {
    return { premium: true, message: erreur.error.message };
  }
  if (erreur instanceof HttpErrorResponse && erreur.status === 404) {
    return {
      premium: false,
      message: $localize`:@@erreurContenu.ceContenuEstIntrouvable:Ce contenu est introuvable.`,
    };
  }
  return {
    premium: false,
    message:
      lireErreursApi(erreur).general ??
      $localize`:@@erreurContenu.erreurEstSurvenue:Une erreur est survenue.`,
  };
}
