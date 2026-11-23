import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Page affichée pour une adresse qui n'existe pas (lien cassé, faute de frappe).
 * Avant, l'élève était renvoyé sans explication vers l'accueil.
 */
@Component({
  selector: 'app-introuvable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="page introuvable">
      <h1 i18n="@@introuvable.titre">Page introuvable</h1>
      <p i18n="@@introuvable.explication">
        Cette page n'existe pas ou a été déplacée. Vérifiez l'adresse, ou reprenez depuis l'une des
        pages ci-dessous.
      </p>
      <div class="actions">
        <a i18n="@@introuvable.accueil" class="bouton" routerLink="/">Retour à l'accueil</a>
        <a i18n="@@introuvable.cours" class="bouton bouton--secondaire" routerLink="/cours">
          Voir les cours
        </a>
      </div>
      <p i18n="@@introuvable.aide">
        Besoin d'aide ? Consultez les
        <a routerLink="/questions-frequentes">questions fréquentes</a>.
      </p>
    </section>
  `,
  styles: `
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-block: 1.5rem;
    }
  `,
})
export class Introuvable {}
