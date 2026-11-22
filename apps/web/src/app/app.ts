import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { AuthService } from './core/auth/auth.service';
import { CONTACT } from './core/contact';
import { Logo } from './core/layout/logo';
import { PiedDePage } from './core/layout/pied-de-page';
import { LIENS_MENU } from './core/navigation';

/** Coquille de l'application : menu commun, page affichée et pied de page. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, PiedDePage],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'menuOuvert.set(false)' },
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly contact = CONTACT;
  protected readonly liens = LIENS_MENU;

  /** Menu déroulant sur téléphone (sur grand écran, il est toujours affiché). */
  protected readonly menuOuvert = signal(false);
  protected readonly deconnexionEnCours = signal(false);

  private readonly router = inject(Router);

  constructor() {
    // Le menu se referme dès qu'on change de page.
    this.router.events
      .pipe(
        filter((evenement) => evenement instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOuvert.set(false));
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
