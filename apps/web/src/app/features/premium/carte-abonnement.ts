import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Carte d'une offre ou d'une formule d'abonnement (Gratuit, Premium, mensuelle, annuelle).
 * Le bouton d'action se place dans la carte (contenu projeté), en bas.
 * Aucun prix n'est inventé : sans prix fixé, on passe « Prix bientôt disponible ».
 */
@Component({
  selector: 'app-carte-abonnement',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.mise-en-avant]': 'miseEnAvant()' },
  template: `
    <article class="boite">
      @if (etiquette()) {
        <p class="etiquette">{{ etiquette() }}</p>
      }
      <h3>{{ titre() }}</h3>
      @if (prix()) {
        <p class="prix">{{ prix() }}</p>
      }
      @if (sousTitre()) {
        <p class="sous-titre">{{ sousTitre() }}</p>
      }
      @if (points().length) {
        <ul class="coches">
          @for (point of points(); track point) {
            <li>{{ point }}</li>
          }
        </ul>
      }
      <div class="action">
        <ng-content />
      </div>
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
      padding: 1.5rem;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-top: 4px solid var(--jt-vert);
      border-radius: 1.25rem;
    }

    p {
      margin: 0;
      color: var(--jt-texte-doux);
    }

    h3 {
      margin: 0;
      font-size: 1.5rem;
    }

    .prix {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--jt-vert-fonce);
    }

    .coches {
      display: grid;
      gap: 0.5rem;
      margin: 0.75rem 0 0;
      padding: 0;
      list-style: none;
    }

    .coches li::before {
      content: '✓';
      margin-right: 0.5rem;
      font-weight: 800;
      color: var(--jt-vert);
    }

    .action {
      display: grid;
      margin-top: auto;
      padding-top: 1.25rem;
    }

    .action:empty {
      display: none;
    }

    /* Offre mise en avant (Premium) : fond vert, texte clair. */
    :host(.mise-en-avant) .boite {
      color: var(--jt-blanc);
      background: linear-gradient(150deg, var(--jt-vert), var(--jt-vert-fonce));
      border: 0;
      box-shadow: 0 20px 40px -18px rgb(7 63 40 / 55%);
    }

    :host(.mise-en-avant) p,
    :host(.mise-en-avant) .coches li::before {
      color: #d1fae5;
    }

    :host(.mise-en-avant) .prix {
      color: var(--jt-jaune);
    }

    .etiquette {
      align-self: flex-start;
      padding: 0.2rem 0.75rem;
      font-size: 0.8125rem;
      font-weight: 700;
      color: var(--jt-vert-fonce);
      background: var(--jt-vert-pale);
      border-radius: 999px;
    }

    :host(.mise-en-avant) .etiquette {
      color: var(--jt-vert-fonce);
      background: var(--jt-jaune-clair);
    }
  `,
})
export class CarteAbonnement {
  readonly titre = input.required<string>();
  readonly sousTitre = input<string>('');
  /** Ex. « 2 000 FCFA / mois » (voir libellePrix). Vide : pas de ligne de prix. */
  readonly prix = input<string>('');
  /** Petite pastille au-dessus du titre, ex. « Pour aller plus loin ». */
  readonly etiquette = input<string>('');
  readonly points = input<readonly string[]>([]);
  readonly miseEnAvant = input(false, { transform: booleanAttribute });
}
