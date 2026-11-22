import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AuthService } from '../../core/auth/auth.service';

/**
 * Présentation du Premium. Au MVP, pas de paiement en ligne : l'apprenant paie par
 * mobile money et l'administrateur active le Premium. Les prix sont encore à définir :
 * on n'affiche donc aucun tarif inventé.
 */
@Component({
  selector: 'app-premium',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page">
      <h1>JàngTech Premium</h1>

      @if (auth.premiumJusquAu(); as fin) {
        <p class="succes" role="status">
          Votre Premium est actif jusqu'au <strong>{{ formaterDate(fin) }}</strong> inclus.
        </p>
      }

      <h2>Gratuit</h2>
      <ul>
        <li>Le plan complet de chaque matière de votre parcours.</li>
        <li>Les premières leçons de chaque chapitre.</li>
        <li>Un nombre limité d'exercices par chapitre, avec votre note.</li>
        <li>Votre progression et des recommandations.</li>
      </ul>

      <h2>Premium</h2>
      <ul>
        <li>Toutes les leçons et tous les exercices.</li>
        <li>Les corrigés détaillés de chaque question.</li>
        <li>Formules mensuelle et annuelle.</li>
      </ul>

      <h2>Comment s'abonner ?</h2>
      <p>
        Le paiement se fait par mobile money (Wave, Orange Money…). Une fois le paiement reçu,
        l'équipe JàngTech active votre Premium, avec une date de début et une date de fin. Il
        s'arrête automatiquement à la date de fin.
      </p>
      <p class="aide">Les tarifs et le numéro de paiement seront bientôt affichés ici.</p>
    </section>
  `,
})
export class Premium {
  protected readonly auth = inject(AuthService);

  protected formaterDate(date: string): string {
    const [annee, mois, jour] = date.split('-');
    return `${jour}/${mois}/${annee}`;
  }
}
