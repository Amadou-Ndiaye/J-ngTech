import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatiereCatalogue } from './parcours';
import { LIBELLES } from '../../core/i18n/libelles';

/**
 * Carte d'un cours dans l'espace de l'élève : image, accès, ressources,
 * progression et bouton « Commencer » / « Continuer le cours ».
 */
@Component({
  selector: 'app-carte-mon-cours',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let c = cours();
    <article class="boite">
      <div class="vignette">
        <img [ngSrc]="image()" width="400" height="220" alt="" [priority]="prioritaire()" />
        <span class="acces" [class.acces--premium]="acces() !== 'Gratuit'">{{ acces() }}</span>
        @if (c.nouveau) {
          <span i18n="@@carteMonCours.nouveau" class="nouveau">Nouveau</span>
        }
      </div>
      <div class="corps">
        @if (precision()) {
          <p class="precision">{{ precision() }}</p>
        }
        <h3>{{ c.libelle }}</h3>

        @if (c.nombre_lecons === 0) {
          <p i18n="@@carteMonCours.contenusPreparation" class="vide">Contenus en préparation</p>
        } @else {
          <ul
            class="infos"
            aria-label="Ressources du cours"
            i18n-aria-label="@@carteMonCours.ressourcesCours"
          >
            <li i18n="@@carteMonCours.lecons">
              {c.nombre_lecons, plural,
                one {{{ c.nombre_lecons }} leçon}
                other {{{ c.nombre_lecons }} leçons}
              }
            </li>
            @if (c.nombre_videos > 0) {
              <li i18n="@@carteMonCours.videos">
                {c.nombre_videos, plural,
                  one {{{ c.nombre_videos }} vidéo}
                  other {{{ c.nombre_videos }} vidéos}
                }
              </li>
            }
            @if (c.nombre_documents > 0) {
              <li i18n="@@carteMonCours.pdf">{{ c.nombre_documents }} PDF</li>
            }
          </ul>

          <div class="avancement">
            <progress
              [value]="c.lecons_terminees"
              [max]="c.nombre_lecons"
              [attr.aria-label]="libelle.avancement(c.libelle)"
            ></progress>
            <span i18n="@@carteMonCours.terminee"
              >{{ c.lecons_terminees }} / {{ c.nombre_lecons }} terminée(s)</span
            >
          </div>

          @if (c.lecons_premium > 0) {
            <p class="premium" i18n="@@carteMonCours.leconsPremium">
              🔒
              {c.lecons_premium, plural,
                one {{{ c.lecons_premium }} leçon Premium}
                other {{{ c.lecons_premium }} leçons Premium}
              }
              ·
              <a routerLink="/premium">Découvrir</a>
            </p>
          }
        }

        <div class="action">
          @if (c.suite; as suite) {
            <a class="bouton" [routerLink]="['/lecons', suite.lecon_id]">
              @if (suite.type === 'commencer') {
                <ng-container i18n="@@carteMonCours.commencer">Commencer</ng-container>
              } @else {
                <ng-container i18n="@@carteMonCours.continuerCours"
                  >Continuer le cours</ng-container
                >
              }
            </a>
          } @else {
            <a
              i18n="@@carteMonCours.voirCours"
              class="bouton bouton--secondaire"
              [routerLink]="['/matieres', c.id]"
            >
              Voir le cours
            </a>
          }
          <a i18n="@@carteMonCours.planExercices" class="plan" [routerLink]="['/matieres', c.id]"
            >Plan et exercices</a
          >
        </div>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .boite {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: var(--jt-rayon-carte);
      box-shadow: var(--jt-ombre-carte);
      transition:
        transform 0.2s,
        box-shadow 0.2s;
    }

    .boite:hover {
      transform: translateY(-3px);
      box-shadow: 0 18px 40px -20px rgb(7 63 40 / 45%);
    }

    .vignette {
      position: relative;
    }

    img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 400 / 220;
      object-fit: cover;
    }

    .acces,
    .nouveau {
      position: absolute;
      top: 0.75rem;
      padding: 0.2rem 0.7rem;
      font-size: 0.8125rem;
      font-weight: 700;
      border-radius: 999px;
    }

    .acces {
      right: 0.75rem;
      color: var(--jt-vert-fonce);
      background: var(--jt-blanc);
    }

    .acces--premium {
      color: var(--jt-blanc);
      background: var(--jt-vert-nuit);
    }

    .nouveau {
      left: 0.75rem;
      color: var(--jt-vert-nuit);
      background: var(--jt-jaune);
    }

    .corps {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1.25rem;
    }

    .precision {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--jt-vert);
    }

    h3 {
      margin: 0;
      font-size: 1.2rem;
    }

    .infos {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: 0.875rem;
    }

    .infos li {
      padding: 0.15rem 0.6rem;
      background: var(--jt-vert-pale);
      border-radius: 999px;
    }

    .avancement {
      display: grid;
      gap: 0.25rem;
      font-size: 0.875rem;
      color: var(--jt-texte-doux);
    }

    progress {
      inline-size: 100%;
      block-size: 0.5rem;
      accent-color: var(--jt-vert);
    }

    .premium,
    .vide {
      margin: 0;
      font-size: 0.875rem;
      color: var(--jt-texte-doux);
    }

    .action {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem 1rem;
      margin-top: auto;
      padding-top: 0.5rem;
    }

    .plan {
      min-block-size: 44px;
      display: inline-flex;
      align-items: center;
      font-size: 0.9375rem;
    }
  `,
})
export class CarteMonCours {
  protected readonly libelle = LIBELLES;
  readonly cours = input.required<MatiereCatalogue>();
  readonly image = input.required<string>();
  /** Précision sous l'image : série, filière, crédits. */
  readonly precision = input<string>('');
  /** L'élève a le Premium (tout est ouvert). */
  readonly premiumActif = input(false);
  /** Première carte visible : sa photo est chargée en priorité (affichage plus rapide). */
  readonly prioritaire = input(false);

  /** Badge : « Premium » si l'élève l'a, sinon « Gratuit » ou « Gratuit + Premium ». */
  protected readonly acces = computed(() => {
    if (this.premiumActif()) {
      return $localize`:@@carteMonCours.premium:Premium`;
    }
    return this.cours().lecons_premium > 0
      ? 'Gratuit + Premium'
      : $localize`:@@carteMonCours.gratuit:Gratuit`;
  });
}
