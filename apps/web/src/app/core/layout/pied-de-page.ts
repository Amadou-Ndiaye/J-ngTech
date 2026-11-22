import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../auth/auth.service';
import { CONTACT } from '../contact';
import { LIENS_MENU } from '../navigation';
import { Logo } from './logo';

/** Pied de page commun à toutes les pages : présentation, liens et contact. */
@Component({
  selector: 'app-pied-de-page',
  imports: [RouterLink, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="pied">
      <div class="conteneur pied__grille">
        <div class="pied__marque">
          <app-logo class="pied__logo" [slogan]="true" [clair]="true" />
          <p>La plateforme d'apprentissage des collégiens, lycéens et étudiants du Sénégal.</p>
          <a class="pied__whatsapp" [href]="contact.whatsappLien" target="_blank" rel="noopener">
            Écrire sur WhatsApp
            <span class="visuellement-cache">(nouvel onglet)</span>
          </a>
        </div>

        <nav aria-label="Apprendre">
          <h2>Apprendre</h2>
          @for (lien of liens; track lien.libelle) {
            @if (lien.chemin !== '/' || lien.fragment) {
              <a
                [routerLink]="lien.chemin"
                [queryParams]="lien.queryParams"
                [fragment]="lien.fragment"
              >
                {{ lien.libelle }}
              </a>
            }
          }
          <a routerLink="/premium">Gratuit et Premium</a>
        </nav>

        <nav aria-label="Mon espace">
          <h2>Mon espace</h2>
          @if (auth.estConnecte()) {
            <a [routerLink]="auth.pageDArrivee()">
              {{ auth.estAdmin() ? 'Tableau de bord' : 'Mes cours' }}
            </a>
            <a routerLink="/mon-compte">Mon compte</a>
          } @else {
            <a routerLink="/inscription">Créer un compte</a>
            <a routerLink="/connexion">Se connecter</a>
          }
        </nav>

        <nav aria-label="Informations">
          <h2>Informations</h2>
          <a routerLink="/questions-frequentes">Questions fréquentes</a>
          <a routerLink="/conditions-utilisation">Conditions d'utilisation</a>
          <a routerLink="/confidentialite">Politique de confidentialité</a>
        </nav>
      </div>

      <div class="conteneur pied__bas">
        <p>© JàngTech · Un projet Minka-Tech</p>
      </div>
    </footer>
  `,
  styles: `
    .pied {
      margin-top: 3rem;
      padding-top: 3rem;
      color: #cfe3d8;
      background: var(--jt-vert-nuit);
    }

    .pied__grille {
      display: grid;
      gap: 2rem;
    }

    .pied__logo {
      margin-bottom: 1rem;
    }

    .pied__marque p {
      margin: 0 0 1rem;
      max-width: 22rem;
    }

    h2 {
      margin: 0 0 0.75rem;
      font-size: 1rem;
      color: #fff;
    }

    nav {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 2.25rem;
      color: #cfe3d8;
      text-decoration: none;
    }

    a:hover {
      color: #fff;
      text-decoration: underline;
    }

    a:focus-visible {
      outline-color: var(--jt-jaune);
    }

    .pied__whatsapp {
      padding: 0.25rem 1rem;
      font-weight: 700;
      color: var(--jt-vert-nuit);
      background: #86efac;
      border-radius: 999px;
    }

    .pied__whatsapp:hover {
      color: var(--jt-vert-nuit);
      background: #bbf7d0;
    }

    .pied__bas {
      margin-top: 2.5rem;
      padding-block: 1.25rem;
      border-top: 1px solid rgb(255 255 255 / 12%);
      font-size: 0.875rem;
    }

    .pied__bas p {
      margin: 0;
    }

    @media (min-width: 48rem) {
      .pied__grille {
        grid-template-columns: 2fr 1fr 1fr 1fr;
      }
    }
  `,
})
export class PiedDePage {
  protected readonly auth = inject(AuthService);
  protected readonly contact = CONTACT;
  protected readonly liens = LIENS_MENU;
}
