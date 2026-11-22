import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/** Page réservée aux apprenants connectés ; sinon, direction la page de connexion. */
export const connecteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? true : inject(Router).createUrlTree(['/connexion']);
};

/**
 * Espace réservé à l'administrateur. Un apprenant est renvoyé à l'accueil.
 * (Ce n'est qu'un confort d'affichage : la vraie protection est faite par l'API.)
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.estConnecte()) {
    return inject(Router).createUrlTree(['/connexion']);
  }
  return auth.estAdmin() ? true : inject(Router).createUrlTree(['/']);
};

/** Page réservée aux visiteurs (connexion, inscription) ; un apprenant connecté va sur son compte. */
export const visiteurGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? inject(Router).createUrlTree(['/mon-compte']) : true;
};
