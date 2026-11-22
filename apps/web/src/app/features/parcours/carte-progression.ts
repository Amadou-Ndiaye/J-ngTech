import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatiereCatalogue } from './parcours';

/** Carte compacte « Continuer mon apprentissage » : cours récent, avancement, leçon à reprendre. */
@Component({
  selector: 'app-carte-progression',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = cours();
    <article class="boite">
      <h3>{{ c.libelle }}</h3>
      @if (c.suite; as suite) {
        <p class="lecon">{{ suite.titre }}</p>
      } @else {
        <p class="lecon">Toutes les leçons ouvertes sont terminées 🎉</p>
      }
      <progress
        [value]="c.lecons_terminees"
        [max]="c.nombre_lecons || 1"
        [attr.aria-label]="'Avancement en ' + c.libelle"
      ></progress>
      <p class="detail">{{ c.lecons_terminees }} / {{ c.nombre_lecons }} leçon(s) terminée(s)</p>
      @if (c.suite; as suite) {
        <a
          class="bouton"
          [routerLink]="['/lecons', suite.lecon_id]"
          [attr.aria-label]="'Reprendre ' + c.libelle + ' : ' + suite.titre"
        >
          {{ suite.type === 'reprendre' ? 'Reprendre' : 'Leçon suivante' }}
        </a>
      } @else {
        <a class="bouton bouton--secondaire" [routerLink]="['/matieres', c.id]">Voir le cours</a>
      }
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .boite {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      height: 100%;
      padding: 1.25rem;
      background: var(--jt-vert-pale);
      border: 1px solid var(--jt-bordure);
      border-radius: 1rem;
    }

    h3 {
      margin: 0;
      font-size: 0.875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--jt-vert-fonce);
    }

    .lecon {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 700;
    }

    progress {
      inline-size: 100%;
      block-size: 0.5rem;
      accent-color: var(--jt-vert);
    }

    .detail {
      margin: 0;
      font-size: 0.875rem;
      color: var(--jt-texte-doux);
    }

    .bouton {
      align-self: flex-start;
      margin-top: auto;
    }
  `,
})
export class CarteProgression {
  readonly cours = input.required<MatiereCatalogue>();
}
