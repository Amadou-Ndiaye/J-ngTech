import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { CONTACT, lienWhatsappAvecMessage } from '../../core/contact';
import { COMPARAISON, Formule, LignePrix, lignesPrix } from '../../core/offres';
import { CarteAbonnement } from './carte-abonnement';

/**
 * Page publique « Gratuit et Premium ».
 * Au MVP, pas de paiement en ligne : l'apprenant écrit sur WhatsApp, paie par mobile money,
 * puis l'administrateur active le Premium (dates de début et de fin).
 */
@Component({
  selector: 'app-premium',
  imports: [RouterLink, CarteAbonnement],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './premium.html',
  styleUrl: './premium.scss',
})
export class Premium {
  protected readonly auth = inject(AuthService);

  protected readonly comparaison = COMPARAISON;
  protected readonly formules: {
    cle: Formule;
    nom: string;
    precision: string;
    prix: LignePrix[];
  }[] = [
    {
      cle: 'mensuelle',
      nom: $localize`:@@premium.mensuelle:Mensuelle`,
      precision: $localize`:@@premium.moisPremium:Un mois de Premium.`,
      prix: lignesPrix('mensuelle'),
    },
    {
      cle: 'annuelle',
      nom: $localize`:@@premium.annuelle:Annuelle`,
      precision: $localize`:@@premium.anneeScolaireComplete:Une année scolaire complète.`,
      prix: lignesPrix('annuelle'),
    },
  ];
  protected readonly lienQuestion = CONTACT.whatsappLien;

  /** Message WhatsApp prérempli : le compte est indiqué pour faciliter l'activation. */
  protected readonly lienPremium = computed(() => {
    const u = this.auth.utilisateur();
    const demande = this.auth.premiumJusquAu()
      ? $localize`:@@premium.messageProlonger:Bonjour, je souhaite prolonger mon Premium JàngTech.`
      : $localize`:@@premium.messagePasser:Bonjour, je souhaite passer au Premium JàngTech.`;
    if (!u) {
      return lienWhatsappAvecMessage(demande);
    }
    const nom = `${u.prenom} ${u.nom}`;
    const contact = u.telephone ?? u.email ?? '';
    return lienWhatsappAvecMessage(
      `${demande} ` +
        $localize`:@@premium.messageCompte:Mon compte : ${nom}:nom:, ${contact}:contact:.`,
    );
  });

  /** Date AAAA-MM-JJ affichée en JJ/MM/AAAA. */
  protected formaterDate(date: string): string {
    const [annee, mois, jour] = date.split('-');
    return `${jour}/${mois}/${annee}`;
  }

  protected estTexte(valeur: boolean | string): valeur is string {
    return typeof valeur === 'string';
  }
}
