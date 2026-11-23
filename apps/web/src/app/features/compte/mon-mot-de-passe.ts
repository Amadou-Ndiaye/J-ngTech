import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ErreursFormulaire, lireErreursApi } from '../../core/api/erreurs-api';
import { AuthService } from '../../core/auth/auth.service';
import { motDePasseSolide } from '../../core/validation/validateurs';

/** Formulaire « Changer mon mot de passe » : mot de passe actuel, puis le nouveau deux fois. */
@Component({
  selector: 'app-mon-mot-de-passe',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (erreurs().general; as message) {
      <p class="alerte" role="alert">{{ message }}</p>
    }
    <form class="formulaire" [formGroup]="formulaire" (ngSubmit)="enregistrer()" novalidate>
      <div class="champ">
        <label i18n="@@monMotDePasse.motPasseActuel" for="mdp-actuel">Mot de passe actuel</label>
        <input
          id="mdp-actuel"
          type="password"
          autocomplete="current-password"
          formControlName="mot_de_passe_actuel"
          [attr.aria-invalid]="!!erreur('mot_de_passe_actuel')"
          aria-describedby="mdp-actuel-erreur"
        />
        <p id="mdp-actuel-erreur" class="erreur">{{ erreur('mot_de_passe_actuel') }}</p>
      </div>
      <div class="champ">
        <label i18n="@@monMotDePasse.nouveauMotPasse" for="mdp-nouveau">Nouveau mot de passe</label>
        <input
          id="mdp-nouveau"
          type="password"
          autocomplete="new-password"
          formControlName="password"
          [attr.aria-invalid]="!!erreur('password')"
          aria-describedby="mdp-nouveau-aide mdp-nouveau-erreur"
        />
        <p i18n="@@monMotDePasse.moins8CaracteresAvec" id="mdp-nouveau-aide" class="aide">
          Au moins 8 caractères, avec une lettre et un chiffre.
        </p>
        <p id="mdp-nouveau-erreur" class="erreur">{{ erreur('password') }}</p>
      </div>
      <div class="champ">
        <label i18n="@@monMotDePasse.confirmezNouveauMotPasse" for="mdp-confirmation"
          >Confirmez le nouveau mot de passe</label
        >
        <input
          id="mdp-confirmation"
          type="password"
          autocomplete="new-password"
          formControlName="password_confirmation"
          [attr.aria-invalid]="!!erreur('password_confirmation')"
          aria-describedby="mdp-confirmation-erreur"
        />
        <p id="mdp-confirmation-erreur" class="erreur">{{ erreur('password_confirmation') }}</p>
      </div>
      <p i18n="@@monMotDePasse.autresAppareilsConnectesSeront" class="aide">
        Vos autres appareils connectés seront déconnectés.
      </p>
      <div class="boutons">
        <button class="bouton" type="submit" [disabled]="envoiEnCours()">
          @if (envoiEnCours()) {
            <ng-container i18n="@@monMotDePasse.enregistrement">Enregistrement…</ng-container>
          } @else {
            <ng-container i18n="@@monMotDePasse.changerMonMotPasse"
              >Changer mon mot de passe</ng-container
            >
          }
        </button>
        <button
          i18n="@@monMotDePasse.annuler"
          class="bouton bouton--secondaire"
          type="button"
          (click)="annule.emit()"
        >
          Annuler
        </button>
      </div>
    </form>
  `,
  styles: `
    .boutons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
  `,
})
export class MonMotDePasse {
  private readonly auth = inject(AuthService);

  readonly enregistre = output();
  readonly annule = output();

  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>({ champs: {}, general: null });

  protected readonly formulaire = inject(FormBuilder).nonNullable.group({
    mot_de_passe_actuel: ['', Validators.required],
    password: ['', [Validators.required, motDePasseSolide]],
    password_confirmation: ['', Validators.required],
  });

  protected erreur(champ: keyof typeof this.formulaire.controls): string | null {
    const controle = this.formulaire.controls[champ];
    if (controle.invalid && controle.touched) {
      return controle.hasError('motDePasseSolide')
        ? $localize`:@@monMotDePasse.messageTropFaible:Au moins 8 caractères, avec une lettre et un chiffre.`
        : $localize`:@@monMotDePasse.ceChampEstObligatoire:Ce champ est obligatoire.`;
    }
    return this.erreurs().champs[champ] ?? null;
  }

  protected async enregistrer(): Promise<void> {
    const v = this.formulaire.getRawValue();
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }
    if (v.password !== v.password_confirmation) {
      this.erreurs.set({
        champs: {
          password_confirmation: $localize`:@@monMotDePasse.deuxMotsPasseNe:Les deux mots de passe ne correspondent pas.`,
        },
        general: null,
      });
      return;
    }

    this.envoiEnCours.set(true);
    this.erreurs.set({ champs: {}, general: null });
    try {
      await this.auth.changerMotDePasse(v);
      this.enregistre.emit();
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }
}
