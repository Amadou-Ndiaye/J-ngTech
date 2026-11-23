import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ErreursFormulaire, lireErreursApi } from '../../core/api/erreurs-api';
import { AuthService } from '../../core/auth/auth.service';
import { numeroLisible } from '../../core/format/telephone';
import { telephoneSenegal } from '../../core/validation/validateurs';

const MESSAGES: Record<string, string> = {
  required: $localize`:@@mesInformations.ceChampEstObligatoire:Ce champ est obligatoire.`,
  telephoneSenegal: $localize`:@@mesInformations.saisissezNumeroMobileSenegalais:Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).`,
  email: $localize`:@@mesInformations.saisissezAdresseEMail:Saisissez une adresse e-mail valide (ex. awa@exemple.com).`,
};

/**
 * Formulaire « Modifier mes informations » (cahier des charges, section 9.D) :
 * prénom, nom, téléphone et/ou e-mail, et numéro du parent pour un mineur.
 */
@Component({
  selector: 'app-mes-informations',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (erreurs().general; as message) {
      <p class="alerte" role="alert">{{ message }}</p>
    }
    <form class="formulaire" [formGroup]="formulaire" (ngSubmit)="enregistrer()" novalidate>
      <div class="champ">
        <label i18n="@@mesInformations.prenom" for="info-prenom">Prénom</label>
        <input
          id="info-prenom"
          autocomplete="given-name"
          formControlName="prenom"
          [attr.aria-invalid]="!!erreur('prenom')"
          aria-describedby="info-prenom-erreur"
        />
        <p id="info-prenom-erreur" class="erreur">{{ erreur('prenom') }}</p>
      </div>
      <div class="champ">
        <label i18n="@@mesInformations.nom" for="info-nom">Nom</label>
        <input
          id="info-nom"
          autocomplete="family-name"
          formControlName="nom"
          [attr.aria-invalid]="!!erreur('nom')"
          aria-describedby="info-nom-erreur"
        />
        <p id="info-nom-erreur" class="erreur">{{ erreur('nom') }}</p>
      </div>
      <p i18n="@@mesInformations.gardezMoinsNumeroTelephone" class="aide" id="info-contact-aide">
        Gardez au moins un numéro de téléphone ou une adresse e-mail : c'est votre identifiant de
        connexion.
      </p>
      <div class="champ">
        <label i18n="@@mesInformations.numeroTelephone" for="info-telephone"
          >Numéro de téléphone</label
        >
        <input
          id="info-telephone"
          type="tel"
          inputmode="tel"
          autocomplete="tel-national"
          formControlName="telephone"
          [attr.aria-invalid]="!!erreur('telephone')"
          aria-describedby="info-contact-aide info-telephone-erreur"
        />
        <p id="info-telephone-erreur" class="erreur">{{ erreur('telephone') }}</p>
      </div>
      <div class="champ">
        <label i18n="@@mesInformations.adresseEMail" for="info-email">Adresse e-mail</label>
        <input
          id="info-email"
          type="email"
          inputmode="email"
          autocomplete="email"
          formControlName="email"
          [attr.aria-invalid]="!!erreur('email')"
          aria-describedby="info-contact-aide info-email-erreur"
        />
        <p id="info-email-erreur" class="erreur">{{ erreur('email') }}</p>
      </div>
      @if (estMineur) {
        <div class="champ">
          <label i18n="@@mesInformations.telephoneParentOuTuteur" for="info-parent"
            >Téléphone de votre parent ou tuteur</label
          >
          <input
            id="info-parent"
            type="tel"
            inputmode="tel"
            formControlName="telephone_parent"
            [attr.aria-invalid]="!!erreur('telephone_parent')"
            aria-describedby="info-parent-erreur"
          />
          <p id="info-parent-erreur" class="erreur">{{ erreur('telephone_parent') }}</p>
        </div>
      }
      <div class="boutons">
        <button class="bouton" type="submit" [disabled]="envoiEnCours()">
          @if (envoiEnCours()) {
            <ng-container i18n="@@mesInformations.enregistrement">Enregistrement…</ng-container>
          } @else {
            <ng-container i18n="@@mesInformations.enregistrer">Enregistrer</ng-container>
          }
        </button>
        <button
          i18n="@@mesInformations.annuler"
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
export class MesInformations {
  private readonly auth = inject(AuthService);
  private readonly moi = this.auth.utilisateur();

  /** Émis après un enregistrement réussi. */
  readonly enregistre = output();
  readonly annule = output();

  protected readonly estMineur = this.moi?.est_mineur === true;
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>({ champs: {}, general: null });

  protected readonly formulaire = inject(FormBuilder).nonNullable.group({
    prenom: [this.moi?.prenom ?? '', [Validators.required, Validators.maxLength(100)]],
    nom: [this.moi?.nom ?? '', [Validators.required, Validators.maxLength(100)]],
    telephone: [numeroLisible(this.moi?.telephone), telephoneSenegal],
    email: [this.moi?.email ?? '', Validators.email],
    telephone_parent: [
      numeroLisible(this.moi?.telephone_parent),
      this.estMineur ? [Validators.required, telephoneSenegal] : [],
    ],
  });

  protected erreur(champ: keyof typeof this.formulaire.controls): string | null {
    const controle = this.formulaire.controls[champ];
    if (controle.invalid && controle.touched) {
      const cle = Object.keys(controle.errors ?? {})[0];
      return MESSAGES[cle] ?? $localize`:@@mesInformations.valeurInvalide:Valeur invalide.`;
    }
    return this.erreurs().champs[champ] ?? null;
  }

  protected async enregistrer(): Promise<void> {
    const v = this.formulaire.getRawValue();
    if (this.formulaire.invalid || (!v.telephone.trim() && !v.email.trim())) {
      this.formulaire.markAllAsTouched();
      if (!v.telephone.trim() && !v.email.trim()) {
        this.erreurs.set({
          champs: {
            telephone: $localize`:@@mesInformations.saisissezNumeroTelephoneOu:Saisissez votre numéro de téléphone ou votre adresse e-mail.`,
          },
          general: null,
        });
      }
      return;
    }

    this.envoiEnCours.set(true);
    this.erreurs.set({ champs: {}, general: null });
    try {
      await this.auth.modifierInformations({
        prenom: v.prenom.trim(),
        nom: v.nom.trim(),
        telephone: v.telephone.trim(),
        email: v.email.trim(),
        ...(this.estMineur ? { telephone_parent: v.telephone_parent.trim() } : {}),
      });
      this.enregistre.emit();
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }
}
