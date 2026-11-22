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

import { lireErreursApi } from '../../core/api/erreurs-api';
import { ContenuRiche } from '../../core/contenu/contenu-riche';
import { PageLecon } from './apprentissage';
import { ApprentissageService } from './apprentissage.service';
import { ErreurContenu, lireErreurContenu } from './erreur-contenu';
import { MediasLecon } from './medias-lecon';
import { StatutContenu } from './statut-contenu';

/** Lecture d'une leçon. */
@Component({
  selector: 'app-lecon',
  imports: [RouterLink, ContenuRiche, StatutContenu, MediasLecon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lecon.html',
})
export class Lecon {
  readonly id = input.required<string>();

  private readonly service = inject(ApprentissageService);

  protected readonly lecon = signal<PageLecon | null>(null);
  protected readonly erreur = signal<ErreurContenu | null>(null);
  protected readonly erreurAction = signal<string | null>(null);
  protected readonly envoiEnCours = signal(false);

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => void this.charger(id));
    });
  }

  protected async terminer(): Promise<void> {
    const lecon = this.lecon();
    if (!lecon) {
      return;
    }
    this.envoiEnCours.set(true);
    this.erreurAction.set(null);
    try {
      await this.service.terminerLecon(lecon.id);
      this.lecon.set({ ...lecon, terminee: true });
    } catch (erreur) {
      this.erreurAction.set(lireErreursApi(erreur).general);
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  private async charger(id: number): Promise<void> {
    this.lecon.set(null);
    this.erreur.set(null);
    try {
      this.lecon.set(await this.service.lecon(id));
      window.scrollTo?.({ top: 0 });
    } catch (erreur) {
      this.erreur.set(lireErreurContenu(erreur));
    }
  }
}
