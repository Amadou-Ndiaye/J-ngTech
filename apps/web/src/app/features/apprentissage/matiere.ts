import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { dureeLisible } from '../../core/format/duree';
import { Competences } from '../cours/competences';
import { PageMatiere, libelleMaitrise, libelleStatut } from './apprentissage';
import { ApprentissageService } from './apprentissage.service';
import { ErreurContenu, lireErreurContenu } from './erreur-contenu';

/** Plan d'une matière : chapitres, leçons et exercices, avec la progression. */
@Component({
  selector: 'app-matiere',
  imports: [RouterLink, Competences],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './matiere.html',
})
export class Matiere {
  /** Identifiant de la ligne de programme, lu dans l'adresse /matieres/:id. */
  readonly id = input.required<string>();

  private readonly service = inject(ApprentissageService);

  protected readonly page = signal<PageMatiere | null>(null);
  protected readonly erreur = signal<ErreurContenu | null>(null);
  protected readonly libelleMaitrise = libelleMaitrise;
  protected readonly libelleStatut = libelleStatut;
  protected readonly duree = dureeLisible;

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => void this.charger(id));
    });
  }

  private async charger(id: number): Promise<void> {
    this.erreur.set(null);
    try {
      this.page.set(await this.service.matiere(id));
    } catch (erreur) {
      this.erreur.set(lireErreurContenu(erreur));
    }
  }
}
