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
      <p i18n="@@conditionsUtilisation.brouillonCoursRedactionCe" class="alerte" role="note">
        <strong>Brouillon – en cours de rédaction.</strong> Ce texte n'est pas encore définitif.
      </p>

      <h1 i18n="@@conditionsUtilisation.conditionsUtilisationJangtech">
        Conditions d'utilisation de JàngTech
      </h1>

      <p i18n="@@conditionsUtilisation.conditionsUtilisationPolitiqueConfidentialite">
        Les conditions d'utilisation et la politique de confidentialité de JàngTech sont en cours de
        rédaction. Elles préciseront notamment :
      </p>
      <ul>
        <li i18n="@@conditionsUtilisation.donneesPersonnellesCollecteesLeur">
          les données personnelles collectées et leur utilisation ;
        </li>
        <li i18n="@@conditionsUtilisation.reglesApplicablesApprenantsMineurs">
          les règles applicables aux apprenants mineurs ;
        </li>
        <li i18n="@@conditionsUtilisation.fonctionnementOffresGratuitePremium">
          le fonctionnement des offres gratuite et Premium ;
        </li>
        <li i18n="@@conditionsUtilisation.droitsConsulterCorrigerSupprimer">
          vos droits : consulter, corriger et supprimer vos données.
        </li>
      </ul>
      <p i18n="@@conditionsUtilisation.premierBrouillonPolitiqueConfidentialite">
        Un premier brouillon de la
        <a routerLink="/confidentialite">politique de confidentialité</a> est déjà disponible.
      </p>
    </section>
  `,
})
export class ConditionsUtilisation {}
