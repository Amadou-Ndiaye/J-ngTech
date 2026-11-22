import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CodeCycle } from '../cours/cours';

interface Parcours {
  numero: string;
  /** Code du cycle, pour filtrer le catalogue. */
  code: CodeCycle;
  nom: string;
  cycle: string;
  description: string;
  classes: readonly string[];
  examen: string;
  /** Fichier de public/images, à remplacer par une photo (400 × 220). */
  image: string;
}

/** Les trois parcours (cahier des charges, section C) : moyen, secondaire, supérieur. */
const PARCOURS: readonly Parcours[] = [
  {
    numero: '01',
    code: 'moyen',
    nom: 'Enseignement moyen',
    cycle: 'Collège',
    description: 'Les bases solides de la 6e à la 3e, chapitre par chapitre.',
    classes: ['6e', '5e', '4e', '3e'],
    examen: 'Préparation au BFEM',
    image: 'images/college.svg',
  },
  {
    numero: '02',
    code: 'secondaire',
    nom: 'Enseignement secondaire',
    cycle: 'Lycée',
    description: 'Des cours adaptés à votre classe et à votre série.',
    classes: ['2nde', '1re', 'Terminale'],
    examen: 'Préparation au baccalauréat',
    image: 'images/lycee.svg',
  },
  {
    numero: '03',
    code: 'superieur',
    nom: 'Enseignement supérieur',
    cycle: 'Université',
    description: 'Selon votre établissement, votre filière et votre semestre.',
    classes: ['Licence', 'Master'],
    examen: 'Système LMD',
    image: 'images/universite.svg',
  },
];

@Component({
  selector: 'app-accueil-parcours',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="niveaux" class="section conteneur" aria-labelledby="titre-niveaux">
      <header class="section__tete">
        <p class="surtitre">Nos parcours</p>
        <h2 id="titre-niveaux">Trois parcours, de la 6e à l'université</h2>
        <p>
          Choisissez votre niveau : vous retrouvez les matières et les chapitres de votre classe.
        </p>
      </header>
      <ul class="grille grille--3">
        @for (p of parcours; track p.numero) {
          <li class="carte-niveau">
            <div class="image">
              <img [ngSrc]="p.image" width="400" height="220" alt="" />
              <span class="numero" aria-hidden="true">{{ p.numero }}</span>
            </div>
            <div class="corps">
              <p class="cycle">{{ p.cycle }}</p>
              <h3>{{ p.nom }}</h3>
              <p>{{ p.description }}</p>
              <ul class="classes" [attr.aria-label]="'Classes : ' + p.cycle">
                @for (classe of p.classes; track classe) {
                  <li>{{ classe }}</li>
                }
              </ul>
              <p class="examen">{{ p.examen }}</p>
              <a
                routerLink="/cours"
                [queryParams]="{ cycle: p.code }"
                [attr.aria-label]="'Voir les cours : ' + p.nom"
              >
                Voir les cours
                <svg class="ico ico--petite" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .carte-niveau {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: var(--jt-rayon-carte);
      box-shadow: var(--jt-ombre-carte);
      transition: transform 0.2s;
    }

    .carte-niveau:hover {
      transform: translateY(-4px);
    }

    .image {
      position: relative;
    }

    img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 400 / 220;
      object-fit: cover;
    }

    /* Grand numéro du parcours, posé sur l'image. */
    .numero {
      position: absolute;
      bottom: -1.25rem;
      left: 1.5rem;
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      font-weight: 800;
      color: var(--jt-vert-nuit);
      background: var(--jt-jaune);
      border: 3px solid var(--jt-blanc);
      border-radius: 50%;
    }

    .corps {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 1.75rem 1.5rem 1.5rem;
    }

    p {
      margin: 0;
      color: var(--jt-texte-doux);
    }

    .cycle {
      font-size: 0.8125rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--jt-vert);
    }

    h3 {
      margin: 0.25rem 0 0.5rem;
      font-size: 1.25rem;
    }

    .classes {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      margin: 1rem 0 0;
      padding: 0;
      list-style: none;
    }

    .classes li {
      padding: 0.2rem 0.65rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--jt-vert-fonce);
      background: var(--jt-vert-pale);
      border-radius: 999px;
    }

    .examen {
      margin-top: 0.75rem;
      font-size: 0.9375rem;
      font-weight: 600;
    }

    a {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      margin-top: auto;
      padding-top: 1rem;
      font-weight: 700;
      color: var(--jt-vert);
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }
  `,
})
export class AccueilParcours {
  protected readonly parcours = PARCOURS;
}
