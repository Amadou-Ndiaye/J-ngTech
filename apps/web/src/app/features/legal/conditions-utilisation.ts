import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Conditions d'utilisation : BROUILLON.
 * Le texte définitif doit être rédigé et relu avant le lancement public
 * (voir specs/cahier-des-charges.md, section 9.E).
 */
@Component({
  selector: 'app-conditions-utilisation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="page">
      <p class="alerte" role="note">
        <strong>Brouillon – en cours de rédaction.</strong> Ce texte n'est pas encore définitif.
      </p>

      <h1>Conditions d'utilisation de JàngTech</h1>

      <p>
        Les conditions d'utilisation et la politique de confidentialité de JàngTech sont en cours de
        rédaction. Elles préciseront notamment :
      </p>
      <ul>
        <li>les données personnelles collectées et leur utilisation ;</li>
        <li>les règles applicables aux apprenants mineurs ;</li>
        <li>le fonctionnement des offres gratuite et Premium ;</li>
        <li>vos droits : consulter, corriger et supprimer vos données.</li>
      </ul>
      <p>
        Un premier brouillon de la
        <a routerLink="/confidentialite">politique de confidentialité</a> est déjà disponible.
      </p>
    </section>
  `,
})
export class ConditionsUtilisation {}
