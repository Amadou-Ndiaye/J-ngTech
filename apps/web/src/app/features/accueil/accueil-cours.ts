import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CarteCours } from '../cours/carte-cours';
import { CoursPublic, versCarte } from '../cours/cours';

/** Section « Nos cours » de l'accueil : les 6 cours les plus fournis, puis lien vers le catalogue. */
@Component({
  selector: 'app-accueil-cours',
  imports: [RouterLink, CarteCours],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (cartes().length) {
      <section id="cours" class="section conteneur" aria-labelledby="titre-cours">
        <header class="section__tete">
          <p class="surtitre">Nos cours</p>
          <h2 id="titre-cours">Des cours pour votre classe</h2>
          <p>Leçons claires, exercices corrigés : commencez gratuitement.</p>
        </header>
        <ul class="cours">
          @for (c of cartes(); track c.id) {
            <li><app-carte-cours [cours]="c" [lien]="lien()" /></li>
          }
        </ul>
        <p class="tout-voir">
          <a class="bouton bouton--secondaire" routerLink="/cours">Voir tout le catalogue</a>
        </p>
      </section>
    }
  `,
  styles: `
    .section {
      padding-bottom: 1rem;
    }

    .cours {
      display: grid;
      gap: 1.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .tout-voir {
      margin: 2rem 0 0;
      text-align: center;
    }

    @media (min-width: 40rem) {
      .cours {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (min-width: 60rem) {
      .cours {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  `,
})
export class AccueilCours {
  /** Destination du lien « Voir le programme » (inscription, matières…). */
  readonly lien = input.required<string>();

  private readonly cours = httpResource<{ data: CoursPublic[] }>(() => '/api/cours');

  /** Cartes prêtes à afficher ; la section reste cachée s'il n'y a aucun cours. */
  protected readonly cartes = computed(() =>
    (this.cours.hasValue() ? this.cours.value().data : []).map(versCarte),
  );
}
