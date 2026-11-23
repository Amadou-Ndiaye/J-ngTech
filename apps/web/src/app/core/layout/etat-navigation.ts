import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';

/** Délai avant d'afficher la barre : pas de clignotement quand la page s'ouvre vite. */
export const DELAI_BARRE_MS = 300;

/**
 * Ce que voit l'élève pendant qu'une page s'ouvre.
 * Le code de chaque page n'est téléchargé qu'à sa première visite : en connexion lente,
 * cela peut prendre plusieurs secondes. Sans signe, l'élève croit que le lien ne marche pas.
 * - attente : fine barre en haut de l'écran (annoncée aux lecteurs d'écran) ;
 * - échec (hors ligne…) : message avec un bouton « Réessayer ».
 */
@Component({
  selector: 'app-etat-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (enCours()) {
      <div
        class="barre"
        role="progressbar"
        aria-label="Chargement de la page"
        i18n-aria-label="@@etatNavigation.chargementPage"
      ></div>
    }
    <p class="visuellement-cache" role="status">
      @if (enCours()) {
        <ng-container i18n="@@etatNavigation.chargement">Chargement de la page…</ng-container>
      }
    </p>

    @if (echec(); as adresse) {
      <div class="echec" role="alert">
        <p i18n="@@etatNavigation.echec">
          La page n'a pas pu s'ouvrir. Vérifiez votre connexion internet, puis réessayez.
        </p>
        <button
          type="button"
          class="bouton"
          (click)="reessayer(adresse)"
          i18n="@@etatNavigation.reessayer"
        >
          Réessayer
        </button>
      </div>
    }
  `,
  styles: `
    .barre {
      position: fixed;
      inset: 0 0 auto;
      z-index: 1000;
      height: 3px;
      overflow: hidden;
      background: color-mix(in srgb, var(--jt-vert) 20%, transparent);
    }

    .barre::after {
      content: '';
      position: absolute;
      inset: 0 auto 0 0;
      width: 40%;
      background: var(--jt-vert);
      animation: avance 1.2s ease-in-out infinite;
    }

    @keyframes avance {
      from {
        transform: translateX(-100%);
      }
      to {
        transform: translateX(250%);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .barre::after {
        width: 100%;
        animation: none;
      }
    }

    .echec {
      position: fixed;
      inset: auto 1rem 1rem;
      z-index: 1000;
      max-width: 30rem;
      margin-inline: auto;
      padding: 1rem;
      border: 1px solid var(--jt-bordure-forte);
      border-radius: 0.75rem;
      background: var(--jt-blanc);
      color: var(--jt-texte);
      box-shadow: 0 8px 24px rgb(0 0 0 / 15%);
    }

    .echec p {
      margin: 0 0 0.75rem;
    }
  `,
})
export class EtatNavigation {
  protected readonly enCours = signal(false);
  /** Adresse de la page qui n'a pas pu s'ouvrir. */
  protected readonly echec = signal<string | null>(null);

  private readonly router = inject(Router);
  private minuterie: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.minuterie));

    this.router.events.pipe(takeUntilDestroyed()).subscribe((evenement) => {
      if (evenement instanceof NavigationStart) {
        clearTimeout(this.minuterie);
        this.minuterie = setTimeout(() => this.enCours.set(true), DELAI_BARRE_MS);
      } else if (
        evenement instanceof NavigationEnd ||
        evenement instanceof NavigationCancel ||
        evenement instanceof NavigationError
      ) {
        clearTimeout(this.minuterie);
        this.enCours.set(false);
        this.echec.set(evenement instanceof NavigationError ? evenement.url : null);
      }
    });
  }

  protected reessayer(adresse: string): void {
    this.echec.set(null);
    void this.router.navigateByUrl(adresse);
  }
}
