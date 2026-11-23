import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { CONTACT, lienWhatsappAvecMessage } from '../../core/contact';
import { COMPARAISON, Formule, libellePrix } from '../../core/offres';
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
  protected readonly formules: { cle: Formule; nom: string; precision: string }[] = [
    { cle: 'mensuelle', nom: 'Mensuelle', precision: 'Un mois de Premium.' },
    { cle: 'annuelle', nom: 'Annuelle', precision: 'Une année scolaire complète.' },
  ];
  protected readonly libellePrix = libellePrix;
  protected readonly lienQuestion = CONTACT.whatsappLien;

  /** Message WhatsApp prérempli : le compte est indiqué pour faciliter l'activation. */
  protected readonly lienPremium = computed(() => {
    const u = this.auth.utilisateur();
    const action = this.auth.premiumJusquAu() ? 'prolonger mon' : 'passer au';
    const compte = u ? ` Mon compte : ${u.prenom} ${u.nom}, ${u.telephone ?? u.email}.` : '';
    return lienWhatsappAvecMessage(`Bonjour, je souhaite ${action} Premium JàngTech.${compte}`);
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
