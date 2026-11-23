import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ErreursFormulaire, lireErreursApi } from '../../../core/api/erreurs-api';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './connexion.html',
})
export class Connexion {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly formulaire = inject(FormBuilder).nonNullable.group({
    identifiant: ['', Validators.required],
    password: ['', Validators.required],
    // Coché par défaut : sur son téléphone, l'élève n'a pas à se reconnecter sans cesse.
    resterConnecte: [true],
  });

  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>({ champs: {}, general: null });

  protected async seConnecter(): Promise<void> {
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.erreurs.set({ champs: {}, general: null });

    try {
      const { identifiant, password, resterConnecte } = this.formulaire.getRawValue();
      await this.auth.connecter(identifiant, password, resterConnecte);
      await this.router.navigate([this.auth.pageDArrivee()]);
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  protected afficherErreurLocale(champ: 'identifiant' | 'password'): boolean {
    const controle = this.formulaire.controls[champ];
    return controle.invalid && controle.touched;
  }
}
