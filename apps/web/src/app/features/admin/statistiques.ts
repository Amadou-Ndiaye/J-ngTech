import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { lireErreursApi } from '../../core/api/erreurs-api';
import { AuthService } from '../../core/auth/auth.service';

interface DonneesStatistiques {
  inscrits: number;
  inscrits_7_jours: number;
  actifs_7_jours: number;
  exercices_faits_7_jours: number;
  premium_actifs: number;
}

/** Tableau de bord de l'administrateur : chiffres clés et raccourcis. */
@Component({
  selector: 'app-statistiques',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page page--large">
      <h1>Tableau de bord</h1>
      <p class="bienvenue">
        Bonjour {{ auth.utilisateur()?.prenom }}, voici l'activité de JàngTech.
      </p>

      <h2>Chiffres clés</h2>
      @if (erreur(); as message) {
        <p class="alerte" role="alert">{{ message }}</p>
      } @else if (stats(); as s) {
        <dl class="tuiles">
          <div class="carte">
            <dt>Apprenants inscrits</dt>
            <dd>{{ s.inscrits }}</dd>
          </div>
          <div class="carte">
            <dt>Nouveaux (7 jours)</dt>
            <dd>{{ s.inscrits_7_jours }}</dd>
          </div>
          <div class="carte">
            <dt>Actifs (7 jours)</dt>
            <dd>{{ s.actifs_7_jours }}</dd>
          </div>
          <div class="carte">
            <dt>Exercices faits (7 jours)</dt>
            <dd>{{ s.exercices_faits_7_jours }}</dd>
          </div>
          <div class="carte">
            <dt>Premium actifs</dt>
            <dd>{{ s.premium_actifs }}</dd>
          </div>
        </dl>
      } @else {
        <p role="status">Chargement…</p>
      }

      <h2>Raccourcis</h2>
      <ul class="raccourcis">
        @for (raccourci of raccourcis; track raccourci.lien) {
          <li>
            <a class="carte" [routerLink]="raccourci.lien">
              <strong>{{ raccourci.titre }}</strong>
              <span>{{ raccourci.texte }}</span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .bienvenue {
      color: var(--couleur-texte-doux);
    }

    h2 {
      margin-top: 1.75rem;
      font-size: 1.25rem;
    }

    .raccourcis {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .raccourcis a {
      display: grid;
      gap: 0.25rem;
      height: 100%;
      margin: 0;
      color: inherit;
      text-decoration: none;
    }

    .raccourcis a:hover {
      border-color: var(--couleur-principale);
      background: #f4faf6;
    }

    .raccourcis strong {
      color: var(--couleur-principale);
    }

    .raccourcis span {
      color: var(--couleur-texte-doux);
    }

    .tuiles {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
      gap: 0.75rem;
    }

    .carte {
      margin: 0;
    }

    dd {
      margin: 0.25rem 0 0;
      font-size: 2rem;
      font-weight: 700;
    }
  `,
})
export class Statistiques implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly auth = inject(AuthService);

  /** Accès rapides aux tâches les plus courantes de l'administrateur. */
  protected readonly raccourcis = [
    { lien: '/admin/lecons', titre: 'Leçons', texte: 'Écrire, relire et publier les leçons' },
    { lien: '/admin/exercices', titre: 'Exercices', texte: 'Créer des quiz et leurs questions' },
    { lien: '/admin/utilisateurs', titre: 'Utilisateurs', texte: 'Voir les apprenants inscrits' },
    { lien: '/admin/premium', titre: 'Premium', texte: 'Activer un abonnement payé' },
    { lien: '/admin/niveaux', titre: 'Structure scolaire', texte: 'Niveaux, séries, filières' },
    { lien: '/admin/reglages', titre: 'Réglages', texte: 'Limites de la version gratuite' },
  ];

  protected readonly stats = signal<DonneesStatistiques | null>(null);
  protected readonly erreur = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      const reponse = await firstValueFrom(
        this.http.get<{ data: DonneesStatistiques }>('/api/admin/statistiques'),
      );
      this.stats.set(reponse.data);
    } catch (erreur) {
      this.erreur.set(lireErreursApi(erreur).general);
    }
  }
}
