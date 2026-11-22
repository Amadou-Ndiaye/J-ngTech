import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { lireErreursApi } from '../../core/api/erreurs-api';

interface DonneesStatistiques {
  inscrits: number;
  inscrits_7_jours: number;
  actifs_7_jours: number;
  exercices_faits_7_jours: number;
  premium_actifs: number;
}

/** Statistiques simples : inscrits, activité, abonnements. */
@Component({
  selector: 'app-statistiques',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page page--large">
      <h1>Statistiques</h1>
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
    </section>
  `,
  styles: `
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
