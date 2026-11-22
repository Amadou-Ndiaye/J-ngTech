import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/** Page réservée aux apprenants connectés ; sinon, direction la page de connexion. */
export const connecteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? true : inject(Router).createUrlTree(['/connexion']);
};

/** Page réservée aux visiteurs (connexion, inscription) ; un apprenant connecté va sur son compte. */
export const visiteurGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? inject(Router).createUrlTree(['/mon-compte']) : true;
};
