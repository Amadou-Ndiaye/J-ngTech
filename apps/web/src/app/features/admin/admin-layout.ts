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
    /* Barre vert foncé, posée sur la bande verte des pages. */
    .menu-admin {
      padding: 0.5rem 1rem;
      background: var(--jt-vert-nuit);
    }

    ul {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      max-width: 72rem;
      margin: 0 auto;
      padding: 0;
      list-style: none;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 2.5rem;
      padding-inline: 0.75rem;
      color: #e3f1e9;
      text-decoration: none;
      border-radius: 999px;
    }

    a:hover {
      color: #fff;
      background: rgb(255 255 255 / 12%);
    }

    a:focus-visible {
      outline-color: var(--jt-jaune);
    }

    a.actif {
      font-weight: 700;
      color: var(--jt-vert-nuit);
      background: var(--jt-jaune);
    }
  `,
})
export class AdminLayout {
  protected readonly pages = PAGES_ADMIN;
}
