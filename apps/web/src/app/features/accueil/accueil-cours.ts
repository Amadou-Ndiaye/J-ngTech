import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CarteCours } from '../cours/carte-cours';
import { CoursPublic, versCarte } from '../cours/cours';

/** Réponse de `GET /api/cours`. */
interface CoursAccueil {
  populaires: CoursPublic[];
  /** Faux tant qu'aucun apprenant n'a ouvert de leçon : on ne parle pas de « populaires ». */
  selon_les_apprenants: boolean;
  gratuits: CoursPublic[];
}

/**
 * Sections « Cours populaires » (ou « Des cours pour votre classe ») et « Cours gratuits »
 * de l'accueil. Chaque section reste cachée si elle n'a aucun cours.
 */
@Component({
  selector: 'app-accueil-cours',
  imports: [RouterLink, CarteCours],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (populaires().length) {
      <section id="cours" class="section conteneur" aria-labelledby="titre-cours">
        <header class="section__tete">
          @if (selonLesApprenants()) {
            <p i18n="@@accueilCours.plusSuivis" class="surtitre">Les plus suivis</p>
            <h2 i18n="@@accueilCours.coursPopulaires" id="titre-cours">Cours populaires</h2>
            <p i18n="@@accueilCours.coursElevesEtudiantsJangtech">
              Les cours que les élèves et étudiants de JàngTech suivent le plus.
            </p>
          } @else {
            <p i18n="@@accueilCours.nosCours" class="surtitre">Nos cours</p>
            <h2 i18n="@@accueilCours.coursClasse" id="titre-cours">Des cours pour votre classe</h2>
            <p i18n="@@accueilCours.leconsClairesExercicesCorriges">
              Leçons claires, exercices corrigés : commencez gratuitement.
            </p>
          }
        </header>
        <ul class="grille">
          @for (c of populaires(); track c.id) {
            <li><app-carte-cours [cours]="c" /></li>
          }
        </ul>
        <p i18n="@@accueilCours.voirToutCatalogue" class="tout-voir">
          <a class="bouton bouton--secondaire" routerLink="/cours">Voir tout le catalogue</a>
        </p>
      </section>
    }

    @if (gratuits().length) {
      <section class="section section--teintee" aria-labelledby="titre-gratuits">
        <div class="conteneur">
          <header class="section__tete section__tete--gauche">
            <p i18n="@@accueilCours.coursGratuits" class="surtitre">Cours gratuits</p>
            <h2 i18n="@@accueilCours.vousDebutezCommencezSans" id="titre-gratuits">
              Vous débutez ? Commencez sans payer.
            </h2>
            <p i18n="@@accueilCours.toutesLeconsCesCours">
              Toutes les leçons de ces cours sont gratuites, sans abonnement.
            </p>
          </header>
          <ul class="liste">
            @for (c of gratuits(); track c.id) {
              <li><app-carte-cours [cours]="c" compacte /></li>
            }
          </ul>
        </div>
      </section>
    }
  `,
  styles: `
    .grille,
    .liste {
      display: grid;
      gap: 1.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .liste {
      gap: 1rem;
    }

    .section__tete--gauche {
      margin-inline: 0;
      text-align: left;
    }

    .tout-voir {
      margin: 2rem 0 0;
      text-align: center;
    }

    /* Colonnes de largeur limitée et centrées : 1 ou 2 cours ne restent pas collés à gauche. */
    @media (min-width: 40rem) {
      .grille {
        grid-template-columns: repeat(auto-fit, minmax(16rem, 23rem));
        justify-content: center;
      }
    }

    @media (min-width: 60rem) {
      .liste {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `,
})
export class AccueilCours {
  private readonly cours = httpResource<{ data: CoursAccueil }>(() => '/api/cours');
  private readonly donnees = computed(() =>
    this.cours.hasValue() ? this.cours.value().data : null,
  );

  protected readonly selonLesApprenants = computed(
    () => this.donnees()?.selon_les_apprenants === true,
  );
  protected readonly populaires = computed(() => (this.donnees()?.populaires ?? []).map(versCarte));
  protected readonly gratuits = computed(() => (this.donnees()?.gratuits ?? []).map(versCarte));
}
