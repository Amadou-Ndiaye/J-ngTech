import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ErreursFormulaire, lireErreursApi } from '../../../core/api/erreurs-api';
import { AuthService } from '../../../core/auth/auth.service';
import { DonneesInscription } from '../../../core/auth/utilisateur';
import { motDePasseSolide, telephoneSenegal } from '../../../core/validation/validateurs';

type Champ =
  | 'prenom'
  | 'nom'
  | 'telephone'
  | 'password'
  | 'password_confirmation'
  | 'est_mineur'
  | 'telephone_parent'
  | 'accord_parental'
  | 'cgu_acceptees';

/** Messages affichés quand la vérification dans le navigateur échoue. */
const MESSAGES: Record<Champ, Record<string, string>> = {
  prenom: { required: 'Saisissez votre prénom.' },
  nom: { required: 'Saisissez votre nom.' },
  telephone: {
    required: 'Saisissez votre numéro de téléphone.',
    telephoneSenegal: 'Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).',
  },
  password: {
    required: 'Choisissez un mot de passe.',
    motDePasseSolide: 'Au moins 8 caractères, avec au moins une lettre et un chiffre.',
  },
  password_confirmation: { required: 'Confirmez votre mot de passe.' },
  est_mineur: { required: 'Indiquez si vous êtes mineur ou majeur.' },
  telephone_parent: {
    required: "Saisissez le numéro d'un parent ou tuteur.",
    telephoneSenegal: 'Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).',
  },
  accord_parental: { required: "L'accord d'un parent ou tuteur est obligatoire." },
  cgu_acceptees: { required: "Vous devez accepter les conditions d'utilisation." },
};

@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './inscription.html',
})
export class Inscription {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly formulaire = this.fb.group({
    prenom: ['', Validators.required],
    nom: ['', Validators.required],
    telephone: ['', [Validators.required, telephoneSenegal]],
    password: ['', [Validators.required, motDePasseSolide]],
    password_confirmation: ['', Validators.required],
    // null tant que l'apprenant n'a pas choisi : on l'oblige à répondre.
    est_mineur: new FormControl<boolean | null>(null, Validators.required),
    telephone_parent: [''],
    accord_parental: [false],
    cgu_acceptees: [false, Validators.requiredTrue],
  });

  protected readonly estMineur = toSignal(this.formulaire.controls.est_mineur.valueChanges, {
    initialValue: null,
  });

  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>({ champs: {}, general: null });

  constructor() {
    // Les champs « parent » ne sont obligatoires que pour un mineur.
    this.formulaire.controls.est_mineur.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((mineur) => this.adapterChampsParent(mineur === true));
  }

  protected async creerCompte(): Promise<void> {
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.erreurs.set({ champs: {}, general: null });

    try {
      await this.auth.inscrire(this.donneesAEnvoyer());
      await this.router.navigate(['/mon-parcours']);
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  /** Message à afficher sous un champ : erreur locale si le champ a été touché, sinon erreur de l'API. */
  protected messageErreur(champ: Champ): string | null {
    const controle = this.formulaire.controls[champ];
    if (controle.invalid && controle.touched && controle.errors) {
      const code = Object.keys(controle.errors)[0];
      return MESSAGES[champ][code] ?? MESSAGES[champ]['required'] ?? 'Champ invalide.';
    }
    return this.erreurs().champs[champ] ?? null;
  }

  private adapterChampsParent(mineur: boolean): void {
    const { telephone_parent, accord_parental } = this.formulaire.controls;

    if (mineur) {
      telephone_parent.setValidators([Validators.required, telephoneSenegal]);
      accord_parental.setValidators(Validators.requiredTrue);
    } else {
      telephone_parent.clearValidators();
      accord_parental.clearValidators();
      telephone_parent.reset('');
      accord_parental.reset(false);
    }

    telephone_parent.updateValueAndValidity();
    accord_parental.updateValueAndValidity();
  }

  private donneesAEnvoyer(): DonneesInscription {
    const valeurs = this.formulaire.getRawValue();
    const mineur = valeurs.est_mineur === true;

    return {
      prenom: valeurs.prenom.trim(),
      nom: valeurs.nom.trim(),
      telephone: valeurs.telephone,
      password: valeurs.password,
      password_confirmation: valeurs.password_confirmation,
      est_mineur: mineur,
      cgu_acceptees: valeurs.cgu_acceptees,
      ...(mineur
        ? { telephone_parent: valeurs.telephone_parent, accord_parental: valeurs.accord_parental }
        : {}),
    };
  }
}
