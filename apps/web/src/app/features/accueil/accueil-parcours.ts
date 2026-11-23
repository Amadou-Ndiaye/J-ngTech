import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CarteCycle } from '../cours/carte-cycle';
import { PARCOURS } from '../cours/parcours';

/** Section « Nos parcours » : les trois parcours, chacun vers sa page. */
@Component({
  selector: 'app-accueil-parcours',
  imports: [CarteCycle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="niveaux" class="section conteneur" aria-labelledby="titre-niveaux">
      <header class="section__tete">
        <p class="surtitre">Nos parcours</p>
        <h2 id="titre-niveaux">Trois parcours, de la 6e à l'université</h2>
        <p>
          Choisissez votre niveau : vous retrouvez les matières et les chapitres de votre classe.
        </p>
      </header>
      <ul class="grille grille--3">
        @for (p of parcours; track p.numero) {
          <li><app-carte-cycle [parcours]="p" /></li>
        }
      </ul>
    </section>
  `,
})
export class AccueilParcours {
  protected readonly parcours = PARCOURS;
}
