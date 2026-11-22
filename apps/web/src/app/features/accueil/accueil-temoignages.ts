import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TEMOIGNAGES } from './temoignages';

/** Section « Ils révisent avec JàngTech » : témoignages d'élèves (voir temoignages.ts). */
@Component({
  selector: 'app-accueil-temoignages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="section conteneur" aria-labelledby="titre-temoignages">
      <header class="section__tete">
        <p class="surtitre">Témoignages</p>
        <h2 id="titre-temoignages">Ils révisent avec JàngTech</h2>
      </header>
      <ul class="temoignages">
        @for (t of temoignages; track $index) {
          <li>
            <figure>
              @if (t.exemple) {
                <p class="exemple">Exemple à remplacer</p>
              }
              <blockquote>« {{ t.texte }} »</blockquote>
              <figcaption>
                <span class="avatar" aria-hidden="true">{{ t.prenom.charAt(0) }}</span>
                <span>
                  <strong>{{ t.prenom }}</strong>
                  <small>{{ t.classe }}</small>
                </span>
              </figcaption>
            </figure>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .section {
      padding-block: 3.5rem;
    }

    .section__tete {
      margin: 0 auto 2rem;
      text-align: center;
    }

    .section__tete h2 {
      margin: 0;
      font-size: 1.75rem;
    }

    .surtitre {
      margin: 0 0 0.5rem;
      font-size: 0.875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--couleur-principale);
    }

    .temoignages {
      display: grid;
      gap: 1rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    figure {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      height: 100%;
      margin: 0;
      padding: 1.5rem;
      background: #fff;
      border: 1px solid var(--jt-bordure);
      border-radius: 1.25rem;
      box-shadow: 0 8px 24px -16px rgb(7 63 40 / 25%);
    }

    .exemple {
      align-self: flex-start;
      margin: 0;
      padding: 0.15rem 0.6rem;
      font-size: 0.8125rem;
      font-weight: 700;
      color: #7c2d12;
      background: #ffedd5;
      border: 1px dashed #c2410c;
      border-radius: 999px;
    }

    blockquote {
      flex: 1;
      margin: 0;
      font-size: 1.0625rem;
      line-height: 1.6;
    }

    figcaption {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    figcaption small {
      display: block;
      color: var(--couleur-texte-doux);
    }

    .avatar {
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      font-weight: 800;
      color: #fff;
      background: var(--couleur-principale);
      border-radius: 50%;
    }

    @media (min-width: 48rem) {
      .temoignages {
        grid-template-columns: repeat(3, 1fr);
      }
    }
  `,
})
export class AccueilTemoignages {
  protected readonly temoignages = TEMOIGNAGES;
}
