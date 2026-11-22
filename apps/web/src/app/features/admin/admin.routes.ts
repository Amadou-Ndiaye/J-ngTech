import { Routes } from '@angular/router';

import { AdminLayout } from './admin-layout';
import { PAGES_ADMIN } from './configs';
import { PageRessource } from './ressource/page-ressource';

/** Routes de /admin : une page générique par élément de la structure pédagogique. */
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: PAGES_ADMIN[0].chemin },
      ...PAGES_ADMIN.map((page) => ({
        path: page.chemin,
        title: `${page.config.titre} – Administration JàngTech`,
        component: PageRessource,
        // Transmis à l'entrée « config » du composant (withComponentInputBinding).
        data: { config: page.config },
      })),
    ],
  },
];
