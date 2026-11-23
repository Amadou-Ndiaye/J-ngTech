import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/** Témoignage publié (prénom et classe seulement). */
export interface Temoignage {
  id: number;
  prenom: string;
  classe: string;
  texte: string;
}

/**
 * Section « Ils révisent avec JàngTech ».
 * Les témoignages sont saisis dans l'administration, avec l'accord des personnes.
 * Tant qu'aucun n'est publié, la section n'apparaît pas (aucun témoignage inventé).
 */
@Component({
  selector: 'app-accueil-temoignages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (temoignages().length > 0) {
      <section class="section conteneur" aria-labelledby="titre-temoignages">
        <header class="section__tete">
          <p i18n="@@accueilTemoignages.temoignages" class="surtitre">Témoignages</p>
          <h2 i18n="@@accueilTemoignages.ilsRevisentAvecJangtech" id="titre-temoignages">
            Ils révisent avec JàngTech
          </h2>
        </header>
        <ul class="temoignages">
          @for (t of temoignages(); track t.id) {
            <li>
              <figure>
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
    }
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
export class AccueilTemoignages implements OnInit {
  private readonly http = inject(HttpClient);

  protected readonly temoignages = signal<Temoignage[]>([]);

  async ngOnInit(): Promise<void> {
    try {
      const reponse = await firstValueFrom(
        this.http.get<{ data: Temoignage[] }>('/api/temoignages'),
      );
      this.temoignages.set(reponse.data);
    } catch {
      // Section facultative : en cas d'erreur, elle ne s'affiche simplement pas.
    }
  }
}
