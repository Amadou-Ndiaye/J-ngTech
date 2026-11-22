import { NgOptimizedImage } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Un cours de la vitrine (réponse de `GET /api/cours`). */
interface CoursVitrine {
  id: number;
  matiere: string;
  niveau: string;
  serie: string | null;
  semestre: number | null;
  cycle: 'moyen' | 'secondaire' | 'superieur';
  chapitres: number;
  lecons: number;
  exercices: number;
}

/** Image de chaque cycle (public/images) : à remplacer par une photo. */
const IMAGES: Record<CoursVitrine['cycle'], string> = {
  moyen: 'images/college.svg',
  secondaire: 'images/lycee.svg',
  superieur: 'images/universite.svg',
};

const CYCLES: Record<CoursVitrine['cycle'], string> = {
  moyen: 'Collège',
  secondaire: 'Lycée',
  superieur: 'Université',
};

function pluriel(n: number, mot: string): string {
  return `${n} ${mot}${n > 1 ? 's' : ''}`;
}

/** Section « Nos cours » : cartes avec image, comme un catalogue de formations. */
@Component({
  selector: 'app-accueil-cours',
  imports: [RouterLink, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (cartes().length) {
      <section id="cours" class="section conteneur" aria-labelledby="titre-cours">
        <header class="tete">
          <p class="surtitre">Nos cours</p>
          <h2 id="titre-cours">Des cours pour votre classe</h2>
          <p>Leçons claires, exercices corrigés : commencez gratuitement.</p>
        </header>
        <ul class="cours">
          @for (c of cartes(); track c.id) {
            <li class="carte-cours">
              <div class="vignette">
                <img [ngSrc]="c.image" width="400" height="220" alt="" />
                <span class="etiquette">{{ c.niveau }}</span>
              </div>
              <div class="corps">
                <h3>{{ c.matiere }}</h3>
                <p class="details">{{ c.precision }}</p>
                <ul class="infos" aria-label="Contenu du cours">
                  <li>{{ c.chapitres }}</li>
                  <li>{{ c.lecons }}</li>
                  <li>{{ c.exercices }}</li>
                </ul>
                <a
                  [routerLink]="lien()"
                  [attr.aria-label]="'Voir le programme : ' + c.matiere + ', ' + c.niveau"
                >
                  Voir le programme
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .section {
      padding-block: 3.5rem 1rem;
      scroll-margin-top: 4rem;
    }

    .tete {
      margin-bottom: 2rem;
      text-align: center;
    }

    .tete h2 {
      margin: 0;
      font-size: 1.75rem;
    }

    .tete p:last-child {
      margin: 0.5rem 0 0;
      color: var(--couleur-texte-doux);
    }

    .surtitre {
      margin: 0 0 0.5rem;
      font-size: 0.875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--couleur-principale);
    }

    .cours {
      display: grid;
      gap: 1.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .carte-cours {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #fff;
      border: 1px solid var(--jt-bordure);
      border-radius: 1.25rem;
      box-shadow: var(--ombre-carte);
      transition:
        transform 0.2s,
        box-shadow 0.2s;
    }

    .carte-cours:hover {
      transform: translateY(-4px);
      box-shadow: 0 18px 40px -20px rgb(7 63 40 / 45%);
    }

    .vignette {
      position: relative;
    }

    .vignette img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 400 / 220;
      object-fit: cover;
    }

    .etiquette {
      position: absolute;
      top: 0.75rem;
      left: 0.75rem;
      padding: 0.2rem 0.7rem;
      font-size: 0.8125rem;
      font-weight: 700;
      color: var(--jt-vert-nuit);
      background: var(--jt-jaune);
      border-radius: 999px;
    }

    .corps {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 1.25rem 1.5rem 1.5rem;
    }

    h3 {
      margin: 0;
      font-size: 1.25rem;
    }

    .details {
      margin: 0.25rem 0 0;
      color: var(--couleur-texte-doux);
    }

    .infos {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 1rem 0;
      padding: 0;
      list-style: none;
      font-size: 0.875rem;
    }

    .infos li {
      padding: 0.2rem 0.6rem;
      color: var(--jt-vert);
      background: var(--jt-vert-pale);
      border-radius: 999px;
    }

    a {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      margin-top: auto;
      min-height: 2.75rem;
      font-weight: 700;
      text-decoration: none;
    }

    a svg {
      width: 1.1rem;
      height: 1.1rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
    }

    @media (min-width: 40rem) {
      .cours {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (min-width: 60rem) {
      .cours {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .carte-cours,
      .carte-cours:hover {
        transition: none;
        transform: none;
      }
    }
  `,
})
export class AccueilCours {
  /** Destination du lien « Voir le programme » (inscription, matières…). */
  readonly lien = input.required<string>();

  private readonly cours = httpResource<{ data: CoursVitrine[] }>(() => '/api/cours');

  /** Cartes prêtes à afficher ; la section reste cachée s'il n'y a aucun cours. */
  protected readonly cartes = computed(() => {
    const liste = this.cours.hasValue() ? this.cours.value().data : [];
    return liste.map((c) => ({
      id: c.id,
      matiere: c.matiere,
      niveau: c.serie ? `${c.niveau} ${c.serie}` : c.niveau,
      precision: c.semestre ? `${CYCLES[c.cycle]} · Semestre ${c.semestre}` : CYCLES[c.cycle],
      image: IMAGES[c.cycle],
      chapitres: pluriel(c.chapitres, 'chapitre'),
      lecons: pluriel(c.lecons, 'leçon'),
      exercices: pluriel(c.exercices, 'exercice'),
    }));
  });
}
