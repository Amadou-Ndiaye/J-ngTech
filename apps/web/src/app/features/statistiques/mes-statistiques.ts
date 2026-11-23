import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { libelleMaitrise } from '../apprentissage/apprentissage';
import { MesStatistiques, ecart, jourCourt } from './statistiques';

/** Statistiques de progression détaillées : Premium seulement. */
@Component({
  selector: 'app-mes-statistiques',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mes-statistiques.html',
  styleUrl: './mes-statistiques.scss',
})
export class MesStatistiquesPage {
  protected readonly statistiques = httpResource<{ data: MesStatistiques }>(
    () => '/api/moi/statistiques',
  );

  protected readonly donnees = computed(() =>
    this.statistiques.hasValue() ? this.statistiques.value().data : null,
  );

  /** Réponse 403 « premium » : compte gratuit. */
  protected readonly reserveAuPremium = computed(() => {
    const erreur = this.statistiques.error();
    return erreur instanceof HttpErrorResponse && erreur.status === 403 && !!erreur.error?.premium;
  });

  /** Semaines du graphique, avec la hauteur de chaque barre (en % de la plus haute). */
  protected readonly semaines = computed(() => {
    const semaines = this.donnees()?.semaines ?? [];
    const max = Math.max(1, ...semaines.map((s) => s.lecons + s.essais));
    return semaines.map((s, index) => ({
      ...s,
      total: s.lecons + s.essais,
      hauteur: ((s.lecons + s.essais) / max) * 100,
      libelle:
        index === semaines.length - 1
          ? $localize`:@@mesStatistiques.cetteSemaine:Cette semaine`
          : jourCourt(s.debut),
    }));
  });

  protected readonly activiteVide = computed(() => this.semaines().every((s) => s.total === 0));

  protected readonly libelleMaitrise = libelleMaitrise;
  protected readonly ecart = ecart;
  protected readonly jourCourt = jourCourt;

  protected pourcentage(fait: number, total: number): number {
    return total === 0 ? 0 : Math.round((fait / total) * 100);
  }
}
