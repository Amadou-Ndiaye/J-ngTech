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
      <p i18n="@@confidentialite.brouillonFaireRelireAvant" class="alerte" role="note">
        <strong>Brouillon – à faire relire avant le lancement.</strong> Ce texte décrit le
        fonctionnement actuel de JàngTech. Il n'a pas encore été validé par un juriste ni par la
        Commission de protection des Données Personnelles (CDP).
      </p>

      <h1 i18n="@@confidentialite.politiqueConfidentialite">Politique de confidentialité</h1>

      <h2 i18n="@@confidentialite.donneesNousGardons">Les données que nous gardons</h2>
      <ul>
        <li i18n="@@confidentialite.numeroTelephoneOuAdresse">
          votre numéro de téléphone ou votre adresse e-mail (celui que vous avez choisi pour vous
          connecter), votre prénom et votre nom ;
        </li>
        <li i18n="@@confidentialite.siVousEtesMineur">
          si vous êtes mineur ou majeur (nous ne demandons pas votre date de naissance) ;
        </li>
        <li i18n="@@confidentialite.mineurNumeroParentOu">
          pour un mineur : le numéro d'un parent ou tuteur et la date de son accord ;
        </li>
        <li i18n="@@confidentialite.parcoursCycleNiveauSerie">
          votre parcours : cycle, niveau, série ou filière, semestre ;
        </li>
        <li i18n="@@confidentialite.leconsLuesResultatsExercices">
          vos leçons lues et vos résultats aux exercices ;
        </li>
        <li i18n="@@confidentialite.abonnementsPremiumDatesDebut">
          vos abonnements Premium (dates de début et de fin).
        </li>
      </ul>

      <h2 i18n="@@confidentialite.pourquoi">Pourquoi</h2>
      <p i18n="@@confidentialite.uniquementFaireFonctionnerJangtech">
        Uniquement pour faire fonctionner JàngTech : vous connecter, vous montrer les cours de votre
        niveau, suivre votre progression et vous proposer quoi réviser.
      </p>
      <p i18n="@@confidentialite.nousNeVendonsPas">
        Nous ne vendons pas vos données et il n'y a pas de publicité ciblée.
      </p>

      <h2 i18n="@@confidentialite.securite">Sécurité</h2>
      <p i18n="@@confidentialite.motPasseEstEnregistre">
        Votre mot de passe est enregistré sous une forme chiffrée (personne ne peut le lire, pas
        même l'équipe JàngTech). Chaque apprenant n'a accès qu'à ses propres données.
      </p>

      <h2 i18n="@@confidentialite.droits">Vos droits</h2>
      <ul>
        <li i18n="@@confidentialite.consulterInformationsDansMon">
          consulter vos informations dans <a routerLink="/mon-compte">Mon compte</a> ;
        </li>
        <li i18n="@@confidentialite.corrigerVousMemeDepuis">
          corriger vous-même, depuis Mon compte, votre prénom, votre nom, votre numéro, votre
          adresse e-mail et, pour un mineur, le numéro de votre parent ou tuteur ;
        </li>
        <li i18n="@@confidentialite.changerMotPasse">changer votre mot de passe ;</li>
        <li i18n="@@confidentialite.modifierParcoursToutMoment">
          modifier votre parcours à tout moment ;
        </li>
        <li i18n="@@confidentialite.supprimerVousMemeCompte">
          supprimer vous-même votre compte depuis Mon compte : vos données personnelles, vos
          lectures et vos résultats sont alors effacés.
        </li>
      </ul>

      <h2 i18n="@@confidentialite.cookies">Cookies</h2>
      <p i18n="@@confidentialite.cookiesNecessaires">
        JàngTech utilise uniquement les cookies nécessaires à son fonctionnement :
      </p>
      <ul>
        <li i18n="@@confidentialite.cookieSession">
          un cookie de connexion, effacé après 2 heures sans activité ;
        </li>
        <li i18n="@@confidentialite.cookieSecurite">
          un cookie de sécurité, qui protège vos envois de formulaire ;
        </li>
        <li i18n="@@confidentialite.cookieResterConnecte">
          si vous cochez « Rester connecté » : un cookie qui vous garde connecté jusqu'à 400 jours,
          effacé dès que vous vous déconnectez.
        </li>
      </ul>
      <p i18n="@@confidentialite.pasDeCookiePublicitaire">
        Il n'y a ni cookie publicitaire ni mesure d'audience. Les vidéos YouTube ne se chargent que
        si vous appuyez sur « Regarder la vidéo » ; les règles de YouTube s'appliquent alors.
      </p>

      <h2 i18n="@@confidentialite.preciserAvantLancement">À préciser avant le lancement</h2>
      <ul>
        <li i18n="@@confidentialite.dureeConservationInformationsAbonnement">
          la durée de conservation des informations d'abonnement après la suppression d'un compte ;
        </li>
        <li i18n="@@confidentialite.lieuHebergementDonnees">le lieu d'hébergement des données ;</li>
        <li i18n="@@confidentialite.coordonneesResponsableDonnees">
          les coordonnées du responsable des données.
        </li>
      </ul>
    </section>
  `,
})
export class Confidentialite {}
