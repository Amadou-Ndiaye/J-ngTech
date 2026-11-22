import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { PAGES_ADMIN } from './configs';

/** Cadre de l'espace d'administration : menu des sections + page affichée. */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="menu-admin" aria-label="Administration">
      <ul>
        <li>
          <a routerLink="tableau-de-bord" routerLinkActive="actif" ariaCurrentWhenActive="page">
            Tableau de bord
          </a>
        </li>
        @for (page of pages; track page.chemin) {
          <li>
            <a [routerLink]="page.chemin" routerLinkActive="actif" ariaCurrentWhenActive="page">
              {{ page.config.titre }}
            </a>
          </li>
        }
      </ul>
    </nav>
    <router-outlet />
  `,
  styles: `
    .menu-admin {
      padding: 0.5rem 1rem;
      background: #f1f5f2;
      border-bottom: 1px solid #d0d0d0;
    }

    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem 1rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 2.75rem;
      color: var(--couleur-principale);
    }

    a.actif {
      font-weight: 700;
    }
  `,
})
export class AdminLayout {
  protected readonly pages = PAGES_ADMIN;
}
