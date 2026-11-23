import { HttpErrorResponse } from '@angular/common/http';

/** Erreurs à afficher dans un formulaire après un appel à l'API. */
export interface ErreursFormulaire {
  /** Message par champ, par exemple { telephone: 'Un compte existe déjà avec ce numéro.' }. */
  champs: Record<string, string>;
  /** Message général affiché en haut du formulaire. */
  general: string | null;
}

/** Traduit une erreur HTTP de l'API en messages compréhensibles pour l'apprenant. */
export function lireErreursApi(erreur: unknown): ErreursFormulaire {
  if (erreur instanceof HttpErrorResponse) {
    // 422 : erreurs de validation renvoyées par Laravel, champ par champ.
    if (erreur.status === 422 && erreur.error?.errors) {
      const champs: Record<string, string> = {};
      for (const [champ, messages] of Object.entries(
        erreur.error.errors as Record<string, string[]>,
      )) {
        champs[champ] = messages[0];
      }
      return { champs, general: null };
    }

    if (erreur.status === 429) {
      return {
        champs: {},
        general:
          erreur.error?.message ??
          $localize`:@@erreursApi.tropTentativesReessayezDans:Trop de tentatives. Réessayez dans une minute.`,
      };
    }

    if (erreur.status === 0) {
      return {
        champs: {},
        general: $localize`:@@erreursApi.connexionImpossibleVerifiezConnexion:Connexion impossible. Vérifiez votre connexion internet puis réessayez.`,
      };
    }

    // 403 (accès refusé) et 409 (conflit, ex. élément encore utilisé) : l'API explique pourquoi.
    if (
      (erreur.status === 403 || erreur.status === 409) &&
      typeof erreur.error?.message === 'string'
    ) {
      return { champs: {}, general: erreur.error.message };
    }
  }

  return {
    champs: {},
    general: $localize`:@@erreursApi.erreurEstSurvenueReessayez:Une erreur est survenue. Réessayez dans un instant.`,
  };
}
