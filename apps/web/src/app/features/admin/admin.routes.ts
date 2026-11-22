import { Routes } from '@angular/router';

import { AdminLayout } from './admin-layout';
import { PAGES_ADMIN } from './configs';
import { PageRessource } from './ressource/page-ressource';
import { Statistiques } from './statistiques';

/** Routes de /admin : une page générique par élément de la structure pédagogique. */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      // /admin ouvre le tableau de bord.
      { path: '', pathMatch: 'full', redirectTo: 'tableau-de-bord' },
      {
        path: 'tableau-de-bord',
        title: 'Tableau de bord – Administration JàngTech',
        component: Statistiques,
      },
      ...PAGES_ADMIN.map((page) => ({
        path: page.chemin,
        title: `${page.config.titre} – Administration JàngTech`,
        component: PageRessource,
        // Transmis à l'entrée « config » du composant (withComponentInputBinding).
        data: { config: page.config },
      })),
      // Ancienne adresse, conservée pour les favoris.
      { path: 'statistiques', redirectTo: 'tableau-de-bord' },
    ],
  },
];
