import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CONTACT } from '../../core/contact';

/**
 * Conditions d'utilisation : BROUILLON (23/11/2026).
 * Il décrit ce que fait réellement l'application (cahier des charges, sections 5, 7 et 9) ;
 * les règles d'usage sont des propositions. Ce qui n'est pas connu (éditeur, remboursement,
 * droit applicable…) est listé « à compléter » : rien n'est inventé.
 * À faire relire par un professionnel du droit avant le lancement public (section 9.E).
 */
@Component({
  selector: 'app-conditions-utilisation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="page">
      <p i18n="@@conditionsUtilisation.brouillonARelire" class="alerte" role="note">
        <strong>Brouillon – à faire relire avant le lancement.</strong> Ce texte décrit le
        fonctionnement actuel de JàngTech. Il n'a pas encore été validé par un juriste. Les points
        encore inconnus sont listés à la fin, dans « À compléter avant le lancement ».
      </p>

      <h1 i18n="@@conditionsUtilisation.conditionsUtilisationJangtech">
        Conditions d'utilisation de JàngTech
      </h1>
      <p i18n="@@conditionsUtilisation.introduction">
        Ces conditions expliquent comment utiliser JàngTech. En créant votre compte, vous les
        acceptez. Elles sont écrites en français simple : si une phrase n'est pas claire,
        écrivez-nous.
      </p>

      <h2 i18n="@@conditionsUtilisation.service">Le service</h2>
      <p i18n="@@conditionsUtilisation.serviceDescription">
        JàngTech est une plateforme pour apprendre et réviser seul, du collège à l'université :
        leçons, exercices et quiz corrigés, suivi de votre progression et conseils de révision,
        selon votre parcours (niveau, série ou filière).
      </p>
      <p i18n="@@conditionsUtilisation.serviceApprenants">
        Tous les comptes sont des comptes d'élèves ou d'étudiants. Il n'y a pas de compte parent,
        enseignant ou établissement.
      </p>

      <h2 i18n="@@conditionsUtilisation.compte">Votre compte</h2>
      <ul>
        <li i18n="@@conditionsUtilisation.comptePersonnel">
          Un compte est personnel : il correspond à une seule personne.
        </li>
        <li i18n="@@conditionsUtilisation.compteConnexion">
          Vous vous connectez avec votre numéro de téléphone ou votre adresse e-mail, et un mot de
          passe. Gardez ce mot de passe pour vous.
        </li>
        <li i18n="@@conditionsUtilisation.compteInformationsExactes">
          Donnez des informations exactes. Vous pouvez les corriger à tout moment dans
          <a routerLink="/mon-compte">Mon compte</a>.
        </li>
        <li i18n="@@conditionsUtilisation.compteTelephonePartage">
          Sur un téléphone ou un ordinateur partagé, décochez « Rester connecté » à la connexion et
          déconnectez-vous après usage.
        </li>
        <li i18n="@@conditionsUtilisation.compteMotDePasseOublie">
          Mot de passe oublié : écrivez-nous sur WhatsApp ; après vérification, nous vous donnons un
          nouveau mot de passe.
        </li>
        <li i18n="@@conditionsUtilisation.compteSuppression">
          Vous pouvez supprimer votre compte vous-même, à tout moment, depuis Mon compte, en
          confirmant avec votre mot de passe.
        </li>
      </ul>

      <h2 i18n="@@conditionsUtilisation.mineurs">Élèves mineurs</h2>
      <p i18n="@@conditionsUtilisation.mineursAccord">
        À l'inscription, vous indiquez si vous avez moins de 18 ans. Dans ce cas, vous donnez le
        numéro de téléphone d'un parent ou tuteur et vous confirmez qu'il est d'accord. Le parent
        n'a pas de compte et n'agit pas sur le site.
      </p>

      <h2 i18n="@@conditionsUtilisation.gratuitPremium">Gratuit et Premium</h2>
      <ul>
        <li i18n="@@conditionsUtilisation.gratuit">
          La version gratuite ne s'arrête jamais. Elle ouvre le plan complet de vos matières, les
          premières leçons et une partie des exercices de chaque chapitre, votre note à chaque quiz
          et votre progression.
        </li>
        <li i18n="@@conditionsUtilisation.premium">
          Le Premium ouvre toutes les leçons et tous les exercices de votre parcours, avec le
          corrigé détaillé, les sujets d'entraînement aux examens et les statistiques détaillées.
        </li>
        <li i18n="@@conditionsUtilisation.prix">
          Les prix dépendent de votre cycle (collège, lycée ou université) et de la formule
          (mensuelle ou annuelle). Ils sont affichés sur la page
          <a routerLink="/premium">Gratuit et Premium</a>.
        </li>
        <li i18n="@@conditionsUtilisation.paiement">
          Vous payez par mobile money (Wave, Orange Money…) après nous avoir écrit sur WhatsApp. Une
          fois le paiement reçu, l'équipe JàngTech active votre Premium, avec une date de début et
          une date de fin.
        </li>
        <li i18n="@@conditionsUtilisation.finPremium">
          Le Premium s'arrête automatiquement à la date de fin : pas de renouvellement automatique
          ni de prélèvement. Vous êtes prévenu sur le site 7 jours avant. Ensuite, votre compte
          repasse en version gratuite et vous gardez votre progression.
        </li>
      </ul>

      <h2 i18n="@@conditionsUtilisation.contenus">Les contenus</h2>
      <ul>
        <li i18n="@@conditionsUtilisation.contenusStatut">
          Chaque leçon et chaque exercice indique son statut : « démonstration » (pas encore vérifié
          par un enseignant), « en relecture » ou « validé ».
        </li>
        <li i18n="@@conditionsUtilisation.contenusErreurs">
          Malgré nos vérifications, un contenu peut contenir une erreur : signalez-la-nous sur
          WhatsApp. JàngTech aide à réviser ; il ne remplace ni votre enseignant ni le programme
          officiel.
        </li>
        <li i18n="@@conditionsUtilisation.contenusVideos">
          Les vidéos sont hébergées sur YouTube et ne se chargent que si vous appuyez sur « Regarder
          la vidéo ». Les règles de YouTube s'appliquent alors à la vidéo.
        </li>
      </ul>

      <h2 i18n="@@conditionsUtilisation.regles">Règles d'utilisation</h2>
      <p i18n="@@conditionsUtilisation.reglesIntro">En utilisant JàngTech, vous vous engagez à :</p>
      <ul>
        <li i18n="@@conditionsUtilisation.reglePartage">
          ne pas prêter votre compte ni partager votre mot de passe ;
        </li>
        <li i18n="@@conditionsUtilisation.regleAcces">
          ne pas essayer d'accéder aux données d'un autre élève, ni aux contenus Premium sans
          abonnement ;
        </li>
        <li i18n="@@conditionsUtilisation.regleDiffusion">
          ne pas recopier ni diffuser les leçons, exercices, corrigés et PDF en dehors de votre
          usage personnel, sans l'accord de JàngTech.
        </li>
      </ul>

      <h2 i18n="@@conditionsUtilisation.donnees">Vos données personnelles</h2>
      <p i18n="@@conditionsUtilisation.donneesRenvoi">
        Les données que nous gardons, pourquoi, et vos droits sont expliqués dans la
        <a routerLink="/confidentialite">politique de confidentialité</a>. Nous ne vendons pas vos
        données et il n'y a pas de publicité ciblée.
      </p>

      <h2 i18n="@@conditionsUtilisation.disponibilite">Disponibilité du site</h2>
      <p i18n="@@conditionsUtilisation.disponibiliteTexte">
        Le site peut être momentanément indisponible, par exemple pendant une mise à jour. Si la
        connexion coupe pendant un quiz, vos réponses sont gardées sur votre téléphone pour être
        envoyées plus tard.
      </p>

      <h2 i18n="@@conditionsUtilisation.contact">Nous contacter</h2>
      <p i18n="@@conditionsUtilisation.contactTexte">
        Pour une question, un paiement ou une erreur dans un contenu :
        <a [href]="lienWhatsapp" target="_blank" rel="noopener">écrivez-nous sur WhatsApp</a>.
      </p>

      <h2 i18n="@@conditionsUtilisation.aCompleter">À compléter avant le lancement</h2>
      <ul>
        <li i18n="@@conditionsUtilisation.aCompleterEditeur">
          qui édite JàngTech : nom, statut juridique, adresse et contact du responsable ;
        </li>
        <li i18n="@@conditionsUtilisation.aCompleterRemboursement">
          s'il est possible d'être remboursé, et dans quels cas ;
        </li>
        <li i18n="@@conditionsUtilisation.aCompleterChangementCycle">
          ce qui se passe quand un élève change de cycle pendant son Premium (le prix n'est pas le
          même au collège) ;
        </li>
        <li i18n="@@conditionsUtilisation.aCompleterNonRespect">
          ce que JàngTech peut faire si les règles d'utilisation ne sont pas respectées ;
        </li>
        <li i18n="@@conditionsUtilisation.aCompleterContenus">
          à qui appartiennent les contenus (leçons, exercices, corrigés) ;
        </li>
        <li i18n="@@conditionsUtilisation.aCompleterModification">
          comment les élèves sont prévenus quand ces conditions changent, et la date d'entrée en
          vigueur ;
        </li>
        <li i18n="@@conditionsUtilisation.aCompleterDroit">
          le droit applicable et le tribunal compétent en cas de litige.
        </li>
      </ul>
    </section>
  `,
})
export class ConditionsUtilisation {
  protected readonly lienWhatsapp = CONTACT.whatsappLien;
}
