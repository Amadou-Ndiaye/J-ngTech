import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { AuthService } from './core/auth/auth.service';
import { EtatNavigation } from './core/layout/etat-navigation';
import { Logo } from './core/layout/logo';
import { PiedDePage } from './core/layout/pied-de-page';
import { LIENS_MENU } from './core/navigation';
import { Cloche } from './core/notifications/cloche';
import { NotificationsService } from './core/notifications/notifications.service';

/** Coquille de l'application : menu commun, page affichée et pied de page. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, PiedDePage, Cloche, EtatNavigation],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'menuOuvert.set(false)' },
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly liens = LIENS_MENU;

  /** Menu déroulant sur téléphone (sur grand écran, il est toujours affiché). */
  protected readonly menuOuvert = signal(false);
  protected readonly deconnexionEnCours = signal(false);

  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationsService);
  /** Dernier chargement des notifications (ms), pour ne pas interroger l'API à chaque page. */
  private dernierChargement = 0;

  constructor() {
    // Le menu se referme dès qu'on change de page.
    this.router.events
      .pipe(
        filter((evenement) => evenement instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.menuOuvert.set(false);
        this.rafraichirNotifications();
      });

    // Connexion d'un apprenant : on charge ses notifications ; déconnexion : on les efface.
    effect(() => {
      const utilisateur = this.auth.utilisateur();
      if (utilisateur && utilisateur.role !== 'admin') {
        this.dernierChargement = Date.now();
        void this.notifications.charger();
      } else {
        this.notifications.vider();
      }
    });
  }

  /** Au fil de la navigation, au plus une fois par minute. */
  private rafraichirNotifications(): void {
    const apprenant = this.auth.estConnecte() && !this.auth.estAdmin();
    if (apprenant && Date.now() - this.dernierChargement > 60_000) {
      this.dernierChargement = Date.now();
      void this.notifications.charger();
    }
  }

  protected basculerMenu(): void {
    this.menuOuvert.update((ouvert) => !ouvert);
  }

  /** Un clic sur un lien du menu le referme (même si l'on reste sur la même page). */
  protected fermerSiLien(evenement: Event): void {
    if ((evenement.target as HTMLElement).closest('a')) {
      this.menuOuvert.set(false);
    }
  }

  /** Ferme la session puis revient à l'accueil. */
  protected async seDeconnecter(): Promise<void> {
    this.deconnexionEnCours.set(true);
    try {
      await this.auth.deconnecter();
      await this.router.navigate(['/']);
    } finally {
      this.deconnexionEnCours.set(false);
      this.menuOuvert.set(false);
    }
  }
}
