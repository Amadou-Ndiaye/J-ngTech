import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

/** Bannière du haut de l'accueil : titre, boutons et image. */
@Component({
  selector: 'app-accueil-banniere',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './accueil-banniere.html',
  styleUrl: './accueil-banniere.scss',
})
export class AccueilBanniere {
  protected readonly auth = inject(AuthService);

  /** Destination et texte du bouton principal (choisis par la page d'accueil). */
  readonly lien = input.required<string>();
  readonly texte = input.required<string>();
}
