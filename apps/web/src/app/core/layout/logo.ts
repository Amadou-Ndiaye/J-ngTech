import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Logo de JàngTech : un livre ouvert dont la page de droite monte comme une flèche
 * (« apprendre, progresser »), avec le nom et, en option, le slogan.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.logo--clair]': 'clair()' },
  template: `
    <svg class="marque" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" class="fond" />
      <path d="M8 13.5c4-1.6 8-1.2 12 1.2v14c-4-2.4-8-2.8-12-1.2z" class="page-gauche" />
      <path d="M20 14.7c3.2-2 6.4-2.6 9.6-1.9V27c-3.2-.7-6.4-.1-9.6 1.9z" class="page-droite" />
      <path d="M26 9.5l5.5-.5-.5 5.5M31.5 9l-6.5 6.5" class="fleche" />
    </svg>
    <span class="texte">
      <span class="nom">Jàng<span class="accent">Tech</span></span>
      @if (slogan()) {
        <span class="slogan" i18n="@@cadre.slogan">Apprendre, progresser et réussir.</span>
      }
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      color: var(--jt-texte);
    }

    .marque {
      flex: none;
      width: 2.5rem;
      height: 2.5rem;
    }

    .fond {
      fill: var(--jt-vert);
    }

    .page-gauche {
      fill: var(--jt-blanc);
    }

    .page-droite {
      fill: var(--jt-jaune);
    }

    .fleche {
      fill: none;
      stroke: var(--jt-jaune);
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .texte {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }

    .nom {
      font-size: 1.375rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .accent {
      color: var(--jt-vert);
    }

    .slogan {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--jt-texte-doux);
    }

    /* Version sur fond foncé (pied de page). */
    :host(.logo--clair) {
      color: var(--jt-blanc);
    }

    :host(.logo--clair) .accent {
      color: #86efac;
    }

    :host(.logo--clair) .slogan {
      color: #cfe3d8;
    }
  `,
})
export class Logo {
  /** Affiche le slogan sous le nom. */
  readonly slogan = input(false);
  /** Couleurs adaptées à un fond foncé. */
  readonly clair = input(false);
}
