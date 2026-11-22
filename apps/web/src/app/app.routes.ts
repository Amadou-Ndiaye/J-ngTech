import { Routes } from '@angular/router';

import { adminGuard, connecteGuard, visiteurGuard } from './core/auth/auth.guards';

// Chargement « paresseux » : le code d'une page n'est téléchargé que lorsqu'on la visite.
export const routes: Routes = [
  {
    path: '',
    title: 'JàngTech',
    loadComponent: () => import('./features/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'inscription',
    title: 'Créer un compte – JàngTech',
    canActivate: [visiteurGuard],
    loadComponent: () =>
      import('./features/auth/inscription/inscription').then((m) => m.Inscription),
  },
  {
    path: 'connexion',
    title: 'Se connecter – JàngTech',
    canActivate: [visiteurGuard],
    loadComponent: () => import('./features/auth/connexion/connexion').then((m) => m.Connexion),
  },
  {
    path: 'mon-compte',
    title: 'Mon compte – JàngTech',
    canActivate: [connecteGuard],
    loadComponent: () => import('./features/compte/mon-compte').then((m) => m.MonCompte),
  },
  {
    path: 'conditions-utilisation',
    title: "Conditions d'utilisation – JàngTech",
    loadComponent: () =>
      import('./features/legal/conditions-utilisation').then((m) => m.ConditionsUtilisation),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
