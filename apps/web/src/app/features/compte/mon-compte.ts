import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ErreursFormulaire, lireErreursApi } from '../../core/api/erreurs-api';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-mon-compte',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mon-compte.html',
})
export class MonCompte {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly utilisateur = this.auth.utilisateur;

  /** La suppression se fait en deux temps pour éviter un clic malheureux. */
  protected readonly suppressionDemandee = signal(false);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>({ champs: {}, general: null });

  protected readonly formulaireSuppression = inject(FormBuilder).nonNullable.group({
    password: ['', Validators.required],
  });

  protected async seDeconnecter(): Promise<void> {
    await this.auth.deconnecter();
    await this.router.navigate(['/']);
  }

  protected demanderSuppression(): void {
    this.suppressionDemandee.set(true);
  }

  protected annulerSuppression(): void {
    this.suppressionDemandee.set(false);
    this.formulaireSuppression.reset();
    this.erreurs.set({ champs: {}, general: null });
  }

  protected async confirmerSuppression(): Promise<void> {
    if (this.formulaireSuppression.invalid) {
      this.formulaireSuppression.markAllAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.erreurs.set({ champs: {}, general: null });

    try {
      await this.auth.supprimerCompte(this.formulaireSuppression.getRawValue().password);
      await this.router.navigate(['/']);
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  protected messageErreurMotDePasse(): string | null {
    const controle = this.formulaireSuppression.controls.password;
    if (controle.invalid && controle.touched) {
      return 'Saisissez votre mot de passe pour confirmer.';
    }
    return this.erreurs().champs['password'] ?? null;
  }
}
