import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CONTACT, lienWhatsappAvecMessage } from '../../core/contact';

/** Les profils proposés dans le formulaire de contact. */
const PROFILS = [
  $localize`:@@aPropos.eleve:Élève`,
  $localize`:@@aPropos.parent:Parent`,
  $localize`:@@aPropos.etudiant:Étudiant`,
  $localize`:@@aPropos.enseignant:Enseignant`,
  $localize`:@@aPropos.autre:Autre`,
] as const;

/**
 * Page « À propos » (/a-propos) : présentation, mission, vision, engagements et contact.
 * Les textes reprennent le cahier des charges (specs/cahier-des-charges.md, sections 2, 7, 9, 10).
 *
 * Contact : le formulaire n'enregistre rien sur JàngTech. Il ouvre WhatsApp avec le
 * message déjà rédigé ; la personne l'envoie elle-même depuis son téléphone.
 */
@Component({
  selector: 'app-a-propos',
  imports: [RouterLink, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './a-propos.html',
  styleUrl: './a-propos.scss',
})
export class APropos {
  protected readonly contact = CONTACT;
  protected readonly profils = PROFILS;

  /** Vrais chiffres de la plateforme ; le bloc reste caché si l'API ne répond pas. */
  private readonly chiffres = httpResource<{
    data: { niveaux: number; matieres: number; lecons: number; exercices: number };
  }>(() => '/api/chiffres');

  protected readonly tuiles = computed(() => {
    if (!this.chiffres.hasValue()) return [];
    const c = this.chiffres.value().data;
    return [
      { valeur: c.niveaux, libelle: $localize`:@@aPropos.niveaux:Niveaux` },
      { valeur: c.lecons, libelle: $localize`:@@aPropos.leconsPubliees:Leçons publiées` },
      { valeur: c.exercices, libelle: $localize`:@@aPropos.exercicesCorriges:Exercices corrigés` },
    ];
  });

  protected readonly formulaire = new FormGroup({
    prenom: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(60)] }),
    profil: new FormControl<string>($localize`:@@aPropos.eleve:Élève`, { nonNullable: true }),
    message: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(1000)],
    }),
  });

  /** Vrai après une tentative d'envoi : on affiche alors les erreurs. */
  protected readonly envoiTente = signal(false);

  protected envoyer(): void {
    this.envoiTente.set(true);
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      document.getElementById('contact-message')?.focus();
      return;
    }
    const { prenom, profil, message } = this.formulaire.getRawValue();
    const signature = prenom.trim() ? `${prenom.trim()} (${profil})` : profil;
    const corps = message.trim();
    const texte = $localize`:@@aPropos.messageWhatsapp:Bonjour JàngTech,\n\n${corps}:message:\n\n— ${signature}:signature:`;
    window.open(lienWhatsappAvecMessage(texte), '_blank', 'noopener');
  }

  protected erreurMessage(): string | null {
    const controle = this.formulaire.controls.message;
    if (!(controle.touched || this.envoiTente()) || controle.valid) return null;
    if (controle.hasError('required'))
      return $localize`:@@aPropos.ecrivezMessage:Écrivez votre message.`;
    if (controle.hasError('minlength'))
      return $localize`:@@aPropos.messageEstTropCourt:Votre message est trop court (10 caractères minimum).`;
    return $localize`:@@aPropos.messageEstTropLong:Votre message est trop long (1 000 caractères maximum).`;
  }
}
