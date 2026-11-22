import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'JàngTech',
    // Chargement « paresseux » : le code de la page n'est téléchargé que lorsqu'on la visite.
    loadComponent: () => import('./features/accueil/accueil').then((m) => m.Accueil),
  },
];
