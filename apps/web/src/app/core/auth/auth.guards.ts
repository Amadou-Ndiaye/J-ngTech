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

/**
 * Page réservée aux visiteurs (connexion, inscription) : un apprenant connecté va sur
 * ses matières, un administrateur sur son tableau de bord.
 */
export const visiteurGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? inject(Router).createUrlTree([auth.pageDArrivee()]) : true;
};

/** Page qui demande un parcours défini (le catalogue) ; sinon, direction « Mon parcours ». */
export const parcoursGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.estConnecte()) {
    return inject(Router).createUrlTree(['/connexion']);
  }
  return auth.aUnParcours() ? true : inject(Router).createUrlTree(['/mon-parcours']);
};
