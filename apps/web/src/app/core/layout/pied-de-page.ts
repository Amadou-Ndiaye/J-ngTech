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
          <p i18n="@@pied.presentation">
            La plateforme d'apprentissage des collégiens, lycéens et étudiants du Sénégal.
          </p>
          <a class="pied__whatsapp" [href]="contact.whatsappLien" target="_blank" rel="noopener">
            <ng-container i18n="@@pied.whatsapp">Écrire sur WhatsApp</ng-container>
            <span class="visuellement-cache" i18n="@@commun.nouvelOnglet">(nouvel onglet)</span>
          </a>
        </div>

        <nav aria-label="Apprendre" i18n-aria-label="@@pied.apprendre">
          <h2 i18n="@@pied.apprendre">Apprendre</h2>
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
          <a routerLink="/premium" i18n="@@pied.gratuitPremium">Gratuit et Premium</a>
        </nav>

        <nav aria-label="Mon espace" i18n-aria-label="@@pied.monEspace">
          <h2 i18n="@@pied.monEspace">Mon espace</h2>
          @if (auth.estConnecte()) {
            <a [routerLink]="auth.pageDArrivee()">
              @if (auth.estAdmin()) {
                <ng-container i18n="@@cadre.tableauDeBord">Tableau de bord</ng-container>
              } @else {
                <ng-container i18n="@@cadre.mesCours">Mes cours</ng-container>
              }
            </a>
            <a routerLink="/mon-compte" i18n="@@cadre.monCompte">Mon compte</a>
          } @else {
            <a routerLink="/inscription" i18n="@@pied.creerCompte">Créer un compte</a>
            <a routerLink="/connexion" i18n="@@pied.seConnecter">Se connecter</a>
          }
        </nav>

        <nav aria-label="Informations" i18n-aria-label="@@pied.informations">
          <h2 i18n="@@pied.informations">Informations</h2>
          <a routerLink="/questions-frequentes" i18n="@@pied.questionsFrequentes"
            >Questions fréquentes</a
          >
          <a routerLink="/conditions-utilisation" i18n="@@pied.conditions"
            >Conditions d'utilisation</a
          >
          <a routerLink="/confidentialite" i18n="@@pied.confidentialite"
            >Politique de confidentialité</a
          >
        </nav>
      </div>

      <div class="conteneur pied__bas">
        <p i18n="@@pied.copyright">© JàngTech · Un projet Minka-Tech</p>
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
