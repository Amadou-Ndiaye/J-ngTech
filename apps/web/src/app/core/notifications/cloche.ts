import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { NotificationInterne, NotificationsService } from './notifications.service';

/** Cloche de l'en-tête : nombre de notifications non lues et panneau déroulant. */
@Component({
  selector: 'app-cloche',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'fermer(true)',
    '(document:click)': 'fermerSiDehors($event)',
  },
  template: `
    <button
      #bouton
      type="button"
      class="cloche"
      aria-controls="panneau-notifications"
      [attr.aria-expanded]="ouvert()"
      [attr.aria-label]="libelle()"
      (click)="basculer()"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
      @if (service.nonLues() > 0) {
        <span class="pastille" aria-hidden="true">{{ compteur() }}</span>
      }
    </button>

    @if (ouvert()) {
      <section id="panneau-notifications" class="panneau" aria-labelledby="titre-notifications">
        <div class="panneau__haut">
          <h2 i18n="@@cloche.notifications" id="titre-notifications">Notifications</h2>
          @if (service.nonLues() > 0) {
            <button
              i18n="@@cloche.toutMarquerCommeLu"
              type="button"
              class="tout-lire"
              (click)="service.toutLire()"
            >
              Tout marquer comme lu
            </button>
          }
        </div>

        @switch (service.etat()) {
          @case ('chargement') {
            <p i18n="@@cloche.chargement" class="etat" role="status">Chargement…</p>
          }
          @case ('erreur') {
            <p class="etat" role="alert">
              Impossible de charger les notifications.
              <button
                i18n="@@cloche.reessayer"
                type="button"
                class="tout-lire"
                (click)="service.charger()"
              >
                Réessayer
              </button>
            </p>
          }
          @default {
            @if (service.liste().length === 0) {
              <p i18n="@@cloche.aucuneNotificationInstant" class="etat">
                Aucune notification pour l'instant.
              </p>
            } @else {
              <ul>
                @for (n of service.liste(); track n.id) {
                  <li [class.non-lue]="!n.lue">
                    <a [routerLink]="n.lien ?? '/catalogue'" (click)="ouvrir(n)">
                      <strong>
                        @if (!n.lue) {
                          <span i18n="@@cloche.nonLue" class="visuellement-cache">Non lue : </span>
                        }
                        {{ n.titre }}
                      </strong>
                      <span class="message">{{ n.message }}</span>
                      <span class="date">{{ dateCourte(n.date) }}</span>
                    </a>
                  </li>
                }
              </ul>
            }
          }
        }
      </section>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: inline-flex;
    }

    .cloche {
      position: relative;
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      color: var(--jt-texte);
      background: transparent;
      border: 1px solid var(--jt-bordure);
      border-radius: 0.75rem;
      cursor: pointer;
    }

    .cloche:hover {
      background: var(--jt-vert-pale);
    }

    svg {
      width: 1.4rem;
      height: 1.4rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .pastille {
      position: absolute;
      top: -0.35rem;
      right: -0.35rem;
      min-width: 1.25rem;
      padding: 0 0.3rem;
      font-size: 0.75rem;
      font-weight: 800;
      line-height: 1.25rem;
      color: var(--jt-blanc);
      text-align: center;
      background: #b3261e;
      border-radius: 999px;
    }

    .panneau {
      position: absolute;
      top: calc(100% + 0.5rem);
      right: 0;
      z-index: 20;
      width: min(22rem, calc(100vw - 2rem));
      max-height: min(28rem, 70vh);
      overflow-y: auto;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: 1rem;
      box-shadow: 0 18px 40px -20px rgb(7 63 40 / 45%);
    }

    /* Téléphone et tablette : la cloche n'est pas au bord droit (bouton menu à côté),
       le panneau occupe donc la largeur de l'écran, sous l'en-tête. */
    @media (max-width: 71.99rem) {
      .panneau {
        position: fixed;
        top: 4.5rem;
        right: 1rem;
        left: 1rem;
        width: auto;
      }
    }

    .panneau__haut {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--jt-bordure);
    }

    h2 {
      margin: 0;
      font-size: 1rem;
    }

    .tout-lire {
      min-height: 2.75rem;
      padding: 0 0.25rem;
      font: inherit;
      font-size: 0.875rem;
      color: var(--jt-vert-fonce);
      text-decoration: underline;
      background: none;
      border: 0;
      cursor: pointer;
    }

    .etat {
      margin: 0;
      padding: 1rem;
      color: var(--jt-texte-doux);
    }

    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li + li {
      border-top: 1px solid var(--jt-bordure);
    }

    li a {
      display: grid;
      gap: 0.2rem;
      padding: 0.75rem 1rem;
      color: var(--jt-texte);
      text-decoration: none;
    }

    li a:hover {
      background: var(--jt-vert-pale);
    }

    .non-lue a {
      border-left: 4px solid var(--jt-vert);
    }

    .message,
    .date {
      font-size: 0.875rem;
      color: var(--jt-texte-doux);
    }
  `,
})
export class Cloche {
  protected readonly service = inject(NotificationsService);
  private readonly hote = inject(ElementRef<HTMLElement>);
  private readonly bouton = viewChild.required<ElementRef<HTMLButtonElement>>('bouton');

  protected readonly ouvert = signal(false);
  protected readonly compteur = computed(() => {
    const n = this.service.nonLues();
    return n > 9 ? '9+' : String(n);
  });
  protected readonly libelle = computed(() => {
    const n = this.service.nonLues();
    if (n === 0) {
      return $localize`:@@cloche.notifications:Notifications`;
    }
    return n > 1
      ? $localize`:@@cloche.nonLues:Notifications, ${n}:nombre: non lues`
      : $localize`:@@cloche.uneNonLue:Notifications, ${n}:nombre: non lue`;
  });

  protected basculer(): void {
    const ouvrir = !this.ouvert();
    this.ouvert.set(ouvrir);
    if (ouvrir) {
      void this.service.charger();
    }
  }

  protected fermer(rendreFocus = false): void {
    if (!this.ouvert()) {
      return;
    }
    this.ouvert.set(false);
    if (rendreFocus) {
      this.bouton().nativeElement.focus();
    }
  }

  protected fermerSiDehors(evenement: Event): void {
    if (!this.hote.nativeElement.contains(evenement.target as Node)) {
      this.fermer();
    }
  }

  protected ouvrir(notification: NotificationInterne): void {
    this.ouvert.set(false);
    void this.service.marquerLue(notification);
  }

  /** Date ISO → « 22/11/2026 ». */
  protected dateCourte(iso: string): string {
    return new Date(iso).toLocaleDateString('fr-FR');
  }
}
