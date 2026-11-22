import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { ApiStatusService } from '../../core/api/api-status.service';

type EtatApi = 'chargement' | 'ok' | 'base-indisponible' | 'api-indisponible';

/**
 * Page d'accueil provisoire (étape 0).
 * Elle sert à vérifier que le front Angular communique avec l'API Laravel.
 */
@Component({
  selector: 'app-accueil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="accueil">
      <h2>Bienvenue sur JàngTech</h2>
      <p>Plateforme d'apprentissage pour les collégiens, lycéens et étudiants du Sénégal.</p>

      <div class="statut" role="status" aria-live="polite" [class]="'statut--' + etat()">
        @switch (etat()) {
          @case ('chargement') {
            Vérification de la connexion à l'API…
          }
          @case ('ok') {
            ✅ L'API et la base de données répondent.
          }
          @case ('base-indisponible') {
            ⚠️ L'API répond, mais la base de données est inaccessible.
          }
          @case ('api-indisponible') {
            ❌ L'API ne répond pas.
          }
        }
      </div>
    </section>
  `,
  styles: `
    .accueil {
      max-width: 40rem;
      margin-inline: auto;
      padding: 1rem;
    }

    .statut {
      margin-top: 1.5rem;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      border: 1px solid currentColor;
    }

    .statut--ok {
      color: #1b5e20;
      background: #e8f5e9;
    }

    .statut--base-indisponible {
      color: #7a4100;
      background: #fff3e0;
    }

    .statut--api-indisponible {
      color: #b71c1c;
      background: #ffebee;
    }
  `,
})
export class Accueil {
  private readonly apiStatus = inject(ApiStatusService);

  protected readonly etat = signal<EtatApi>('chargement');

  constructor() {
    this.apiStatus.getHealth().subscribe({
      next: (health) => this.etat.set(health.database === 'ok' ? 'ok' : 'base-indisponible'),
      error: (erreur: unknown) => {
        // L'API renvoie 503 quand elle répond mais que la base est inaccessible.
        const status = (erreur as { status?: number }).status;
        this.etat.set(status === 503 ? 'base-indisponible' : 'api-indisponible');
      },
    });
  }
}
