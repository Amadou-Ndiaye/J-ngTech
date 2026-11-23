import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Politique de confidentialité : BROUILLON.
 * Elle décrit ce que fait réellement l'application (cahier des charges, section 9).
 * Elle doit être relue par un professionnel du droit, et les obligations auprès de la CDP
 * vérifiées, avant le lancement public (section 9.E).
 */
@Component({
  selector: 'app-confidentialite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="page">
      <p class="alerte" role="note">
        <strong>Brouillon – à faire relire avant le lancement.</strong> Ce texte décrit le
        fonctionnement actuel de JàngTech. Il n'a pas encore été validé par un juriste ni par la
        Commission de protection des Données Personnelles (CDP).
      </p>

      <h1>Politique de confidentialité</h1>

      <h2>Les données que nous gardons</h2>
      <ul>
        <li>
          votre numéro de téléphone ou votre adresse e-mail (celui que vous avez choisi pour vous
          connecter), votre prénom et votre nom ;
        </li>
        <li>si vous êtes mineur ou majeur (nous ne demandons pas votre date de naissance) ;</li>
        <li>pour un mineur : le numéro d'un parent ou tuteur et la date de son accord ;</li>
        <li>votre parcours : cycle, niveau, série ou filière, semestre ;</li>
        <li>vos leçons lues et vos résultats aux exercices ;</li>
        <li>vos abonnements Premium (dates de début et de fin).</li>
      </ul>

      <h2>Pourquoi</h2>
      <p>
        Uniquement pour faire fonctionner JàngTech : vous connecter, vous montrer les cours de votre
        niveau, suivre votre progression et vous proposer quoi réviser.
      </p>
      <p>Nous ne vendons pas vos données et il n'y a pas de publicité ciblée.</p>

      <h2>Sécurité</h2>
      <p>
        Votre mot de passe est enregistré sous une forme chiffrée (personne ne peut le lire, pas
        même l'équipe JàngTech). Chaque apprenant n'a accès qu'à ses propres données.
      </p>

      <h2>Vos droits</h2>
      <ul>
        <li>consulter vos informations dans <a routerLink="/mon-compte">Mon compte</a> ;</li>
        <li>
          corriger vous-même, depuis Mon compte, votre prénom, votre nom, votre numéro, votre
          adresse e-mail et, pour un mineur, le numéro de votre parent ou tuteur ;
        </li>
        <li>changer votre mot de passe ;</li>
        <li>modifier votre parcours à tout moment ;</li>
        <li>
          supprimer vous-même votre compte depuis Mon compte : vos données personnelles, vos
          lectures et vos résultats sont alors effacés.
        </li>
      </ul>

      <h2>À préciser avant le lancement</h2>
      <ul>
        <li>
          la durée de conservation des informations d'abonnement après la suppression d'un compte ;
        </li>
        <li>le lieu d'hébergement des données ;</li>
        <li>les coordonnées du responsable des données.</li>
      </ul>
    </section>
  `,
})
export class Confidentialite {}
