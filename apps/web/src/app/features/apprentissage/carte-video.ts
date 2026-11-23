import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

/** Un identifiant YouTube valide : 11 caractères parmi lettres, chiffres, « - » et « _ ». */
const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;

export function idYoutubeValide(id: string | null | undefined): id is string {
  return !!id && ID_YOUTUBE.test(id);
}

/**
 * Carte d'une vidéo YouTube.
 * Rien n'est chargé depuis YouTube avant le clic (ni lecteur, ni miniature) :
 * l'élève ne consomme pas ses données mobiles sans le vouloir.
 * Ne s'affiche pas si l'identifiant n'est pas valide.
 */
@Component({
  selector: 'app-carte-video',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (adresse(); as adresse) {
      <article class="boite">
        <div class="ecran">
          @if (ouverte()) {
            <iframe
              [src]="adresse"
              [title]="titre()"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
            ></iframe>
          } @else {
            <button type="button" class="lancer" (click)="ouverte.set(true)">
              <span class="lecture" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              </span>
              <span i18n="@@carteVideo.regarderVideo" class="lancer__texte">Regarder la vidéo</span>
              <span class="visuellement-cache"> : {{ titre() }}</span>
            </button>
          }
        </div>
        <div class="corps">
          <p i18n="@@carteVideo.video" class="type">Vidéo</p>
          <h3>{{ titre() }}</h3>
          @if (!ouverte()) {
            <p i18n="@@carteVideo.videoUtiliseDonneesMobiles" class="aide">
              La vidéo utilise vos données mobiles : préférez le Wi-Fi si possible.
            </p>
          }
        </div>
      </article>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    /* « boite » et non « carte » : la classe globale .carte ajouterait une marge intérieure. */
    .boite {
      overflow: hidden;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: var(--jt-rayon-carte);
      box-shadow: var(--jt-ombre-carte);
    }

    .ecran {
      position: relative;
      aspect-ratio: 16 / 9;
      background: #031d12;
    }

    iframe,
    .lancer {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      border: 0;
    }

    /* Affiche dessinée (aucune image téléchargée) : dégradé vert et bouton de lecture. */
    .lancer {
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 0.75rem;
      color: var(--jt-blanc);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      background:
        radial-gradient(circle at 80% 20%, rgb(255 255 255 / 12%) 0 18%, transparent 19%),
        linear-gradient(135deg, var(--jt-vert), var(--jt-vert-nuit));
    }

    .lecture {
      display: grid;
      place-items: center;
      inline-size: 4rem;
      block-size: 4rem;
      color: var(--jt-vert-nuit);
      background: var(--jt-jaune);
      border-radius: 50%;
      box-shadow: 0 10px 25px -10px rgb(0 0 0 / 60%);
      transition: transform 0.2s;
    }

    .lecture svg {
      inline-size: 1.75rem;
      block-size: 1.75rem;
      margin-inline-start: 0.2rem;
      fill: currentColor;
    }

    .lancer:hover .lecture {
      transform: scale(1.08);
    }

    .lancer:focus-visible {
      outline: 3px solid var(--jt-jaune);
      outline-offset: -6px;
    }

    .corps {
      padding: 1rem 1.25rem 1.25rem;
    }

    .type {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--jt-vert);
    }

    h3 {
      margin: 0.25rem 0 0;
      font-size: 1.125rem;
    }

    .aide {
      margin-top: 0.5rem;
    }

    @media (prefers-reduced-motion: reduce) {
      .lecture {
        transition: none;
      }

      .lancer:hover .lecture {
        transform: none;
      }
    }
  `,
})
export class CarteVideo {
  readonly youtubeId = input.required<string | null>();
  readonly titre = input($localize`:@@carteVideo.videoLecon:Vidéo de la leçon`);

  private readonly sanitizer = inject(DomSanitizer);

  protected readonly ouverte = signal(false);

  /** Adresse « youtube-nocookie » (pas de cookie de suivi avant la lecture). */
  protected readonly adresse = computed<SafeResourceUrl | null>(() => {
    const id = this.youtubeId();
    if (!idYoutubeValide(id)) {
      return null;
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    );
  });
}
