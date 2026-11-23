import { NgOptimizedImage } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CarteCoursVue } from './cours';

/**
 * Carte d'un cours : image, niveau, matière, contenu, accès et lien.
 * Sur téléphone, ou avec l'attribut `compacte`, elle devient une ligne : image à gauche.
 */
@Component({
  selector: 'app-carte-cours',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.compacte]': 'compacte()' },
  template: `
    @let c = cours();
    <article class="boite">
      <div class="vignette">
        <img [ngSrc]="c.image" width="400" height="220" alt="" />
        <span class="etiquette">{{ c.niveau }}</span>
        @if (c.acces) {
          <span class="acces" [class.acces--premium]="c.acces === 'premium'">
            {{ c.acces === 'premium' ? 'Premium' : 'Gratuit' }}
          </span>
        }
      </div>
      <div class="corps">
        <p class="precision">{{ c.precision }}</p>
        <h3>{{ c.matiere }}</h3>
        <ul class="infos" aria-label="Contenu du cours">
          @for (info of c.infos; track info) {
            <li>{{ info }}</li>
          }
        </ul>
        @if (c.detailAcces) {
          <p class="detail-acces">{{ c.detailAcces }}</p>
        }
        <a
          [routerLink]="['/cours', c.id]"
          [attr.aria-label]="'Voir le programme : ' + c.matiere + ', ' + c.niveau"
        >
          Voir le programme
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </article>
  `,
  styleUrl: './carte-cours.scss',
})
export class CarteCours {
  readonly cours = input.required<CarteCoursVue>();
  /** Ligne compacte (image à gauche), quelle que soit la largeur de l'écran. */
  readonly compacte = input(false, { transform: booleanAttribute });
}
