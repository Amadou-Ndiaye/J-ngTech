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

import { ContenuRiche } from '../../core/contenu/contenu-riche';
import { dureeLisible } from '../../core/format/duree';
import { PageSujet } from './apprentissage';
import { ApprentissageService } from './apprentissage.service';
import { CartePdf } from './carte-pdf';
import { ErreurContenu, lireErreurContenu } from './erreur-contenu';
import { StatutContenu } from './statut-contenu';

/**
 * Sujet d'entraînement à l'examen (Premium) : l'énoncé d'abord,
 * le corrigé seulement quand l'élève le demande, après avoir cherché.
 */
@Component({
  selector: 'app-sujet',
  imports: [RouterLink, ContenuRiche, CartePdf, StatutContenu],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sujet.html',
  styleUrl: './sujet.scss',
})
export class Sujet {
  readonly id = input.required<string>();

  private readonly service = inject(ApprentissageService);

  protected readonly sujet = signal<PageSujet | null>(null);
  protected readonly erreur = signal<ErreurContenu | null>(null);
  protected readonly corrigeVisible = signal(false);
  protected readonly duree = dureeLisible;

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => void this.charger(id));
    });
  }

  protected titreEnonce(titre: string): string {
    return $localize`:@@sujet.titreEnonce:Énoncé : ${titre}:titre:`;
  }

  protected titreCorrige(titre: string): string {
    return $localize`:@@sujet.titreCorrige:Corrigé : ${titre}:titre:`;
  }

  protected basculerCorrige(): void {
    this.corrigeVisible.update((visible) => !visible);
  }

  private async charger(id: number): Promise<void> {
    this.sujet.set(null);
    this.erreur.set(null);
    this.corrigeVisible.set(false);
    try {
      this.sujet.set(await this.service.sujet(id));
      window.scrollTo?.({ top: 0 });
    } catch (erreur) {
      this.erreur.set(lireErreurContenu(erreur));
    }
  }
}
