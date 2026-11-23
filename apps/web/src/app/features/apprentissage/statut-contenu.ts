import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Statut } from './apprentissage';

/**
 * Dit honnêtement à l'apprenant d'où vient un contenu.
 * Un contenu n'est présenté comme validé qu'avec sa source de référence.
 */
@Component({
  selector: 'app-statut-contenu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (statut()) {
      @case ('demonstration') {
        <p
          i18n="@@statutContenu.contenuDemonstrationIlN"
          class="statut-contenu statut-contenu--demo"
        >
          <strong>Contenu de démonstration.</strong> Il n'a pas encore été vérifié par un enseignant
          et ne remplace pas votre cours.
        </p>
      }
      @case ('relecture') {
        <p
          i18n="@@statutContenu.contenuCoursRelectureEnseignant"
          class="statut-contenu statut-contenu--demo"
        >
          <strong>Contenu en cours de relecture</strong> par un enseignant.
        </p>
      }
      @case ('valide') {
        <p class="statut-contenu statut-contenu--valide">
          <strong i18n="@@statutContenu.contenuValide">Contenu validé.</strong>
          @if (source()) {
            Source : {{ source() }}
          }
        </p>
      }
    }
  `,
})
export class StatutContenu {
  readonly statut = input.required<Statut>();
  readonly source = input<string | null>(null);
}
