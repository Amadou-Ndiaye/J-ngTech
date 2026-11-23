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
  | 'mode'
  | 'telephone'
  | 'email'
  | 'password'
  | 'password_confirmation'
  | 'est_mineur'
  | 'telephone_parent'
  | 'accord_parental'
  | 'cgu_acceptees';

/** Messages affichés quand la vérification dans le navigateur échoue. */
const MESSAGES: Record<Champ, Record<string, string>> = {
  prenom: { required: $localize`:@@inscription.saisissezPrenom:Saisissez votre prénom.` },
  nom: { required: $localize`:@@inscription.saisissezNom:Saisissez votre nom.` },
  mode: {
    required: $localize`:@@inscription.choisissezTelephoneOuE:Choisissez téléphone ou e-mail.`,
  },
  telephone: {
    required: $localize`:@@inscription.saisissezNumeroTelephone:Saisissez votre numéro de téléphone.`,
    telephoneSenegal: $localize`:@@inscription.saisissezNumeroMobileSenegalais:Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).`,
  },
  email: {
    required: $localize`:@@inscription.saisissezAdresseEMail:Saisissez votre adresse e-mail.`,
    email: $localize`:@@inscription.saisissezAdresseEMail2:Saisissez une adresse e-mail valide (ex. awa@exemple.com).`,
    maxlength: $localize`:@@inscription.emailTropLong:L'adresse e-mail est trop longue.`,
  },
  password: {
    required: $localize`:@@inscription.choisissezMotPasse:Choisissez un mot de passe.`,
    motDePasseSolide: $localize`:@@inscription.motDePasseTropFaible:Au moins 8 caractères, avec au moins une lettre et un chiffre.`,
  },
  password_confirmation: {
    required: $localize`:@@inscription.confirmezMotPasse:Confirmez votre mot de passe.`,
  },
  est_mineur: {
    required: $localize`:@@inscription.indiquezSiVousEtes:Indiquez si vous êtes mineur ou majeur.`,
  },
  telephone_parent: {
    required: $localize`:@@inscription.numeroParent:Saisissez le numéro d'un parent ou tuteur.`,
    telephoneSenegal: $localize`:@@inscription.saisissezNumeroMobileSenegalais:Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).`,
  },
  accord_parental: {
    required: $localize`:@@inscription.accordParental:L'accord d'un parent ou tuteur est obligatoire.`,
  },
  cgu_acceptees: {
    required: $localize`:@@inscription.accepterConditions:Vous devez accepter les conditions d'utilisation.`,
  },
};

type ModeInscription = 'telephone' | 'email';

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
    // L'apprenant crée son compte avec son téléphone OU son adresse e-mail.
    mode: ['telephone' as ModeInscription, Validators.required],
    telephone: ['', [Validators.required, telephoneSenegal]],
    email: [''],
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

  protected readonly mode = toSignal(this.formulaire.controls.mode.valueChanges, {
    initialValue: 'telephone' as ModeInscription,
  });

  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>({ champs: {}, general: null });

  constructor() {
    // Les champs « parent » ne sont obligatoires que pour un mineur.
    this.formulaire.controls.est_mineur.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((mineur) => this.adapterChampsParent(mineur === true));

    // Seul le champ choisi (téléphone ou e-mail) est obligatoire.
    this.formulaire.controls.mode.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((mode) => this.adapterIdentifiant(mode));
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
      return (
        MESSAGES[champ][code] ??
        MESSAGES[champ]['required'] ??
        $localize`:@@inscription.champInvalide:Champ invalide.`
      );
    }
    return this.erreurs().champs[champ] ?? null;
  }

  private adapterIdentifiant(mode: ModeInscription): void {
    const { telephone, email } = this.formulaire.controls;
    const [actif, inactif] = mode === 'email' ? [email, telephone] : [telephone, email];

    actif.setValidators(
      mode === 'email'
        ? [Validators.required, Validators.email, Validators.maxLength(191)]
        : [Validators.required, telephoneSenegal],
    );
    inactif.clearValidators();
    inactif.reset('');
    telephone.updateValueAndValidity();
    email.updateValueAndValidity();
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
      ...(valeurs.mode === 'email'
        ? { email: valeurs.email.trim() }
        : { telephone: valeurs.telephone }),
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
