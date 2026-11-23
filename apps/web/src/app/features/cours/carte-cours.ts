import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CarteCoursVue } from './cours';

/** Carte d'un cours : image, niveau, matière, contenu, accès et lien. */
@Component({
  selector: 'app-carte-cours',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    /* « boite » et non « carte » : la classe globale .carte ajouterait une marge intérieure. */
    .boite {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: var(--jt-rayon-carte);
      box-shadow: var(--jt-ombre-carte);
      transition:
        transform 0.2s,
        border-color 0.2s,
        box-shadow 0.2s;
    }

    .boite:hover {
      transform: translateY(-4px);
      border-color: rgb(11 93 59 / 35%);
      box-shadow: 0 18px 40px -20px rgb(7 63 40 / 45%);
    }

    .vignette {
      position: relative;
      overflow: hidden;
    }

    .boite:hover img {
      transform: scale(1.03);
    }

    img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 400 / 220;
      object-fit: cover;
      transition: transform 0.3s;
    }

    .etiquette,
    .acces {
      position: absolute;
      top: 0.75rem;
      padding: 0.2rem 0.7rem;
      font-size: 0.8125rem;
      font-weight: 700;
      border-radius: 999px;
    }

    .etiquette {
      left: 0.75rem;
      color: var(--jt-vert-nuit);
      background: var(--jt-jaune);
    }

    .acces {
      right: 0.75rem;
      color: var(--jt-vert-fonce);
      background: var(--jt-blanc);
    }

    .acces--premium {
      color: var(--jt-blanc);
      background: var(--jt-vert-nuit);
    }

    .corps {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 1.25rem 1.5rem 1.5rem;
    }

    .precision {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--jt-vert);
    }

    h3 {
      margin: 0.25rem 0 0;
      font-size: 1.25rem;
    }

    .infos {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 1rem 0 0;
      padding: 0;
      list-style: none;
      font-size: 0.875rem;
    }

    .infos li {
      padding: 0.2rem 0.6rem;
      color: var(--jt-vert-fonce);
      background: var(--jt-vert-pale);
      border-radius: 999px;
    }

    .detail-acces {
      margin: 0.75rem 0 0;
      font-size: 0.9375rem;
      color: var(--jt-texte-doux);
    }

    a {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      margin-top: auto;
      padding-top: 1rem;
      min-height: 2.75rem;
      font-weight: 700;
      color: var(--jt-vert);
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    svg {
      width: 1.1rem;
      height: 1.1rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
    }

    @media (prefers-reduced-motion: reduce) {
      .boite,
      .boite:hover,
      .boite:hover img {
        transition: none;
        transform: none;
      }
    }
  `,
})
export class CarteCours {
  readonly cours = input.required<CarteCoursVue>();
}
