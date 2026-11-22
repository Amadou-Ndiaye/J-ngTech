import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { tailleLisible } from '../../core/format/taille';
import { DocumentLecon } from './apprentissage';

/** Un identifiant YouTube valide : 11 caractères parmi lettres, chiffres, « - » et « _ ». */
const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;

/**
 * Vidéo YouTube et documents PDF d'une leçon.
 * La vidéo n'est chargée qu'au clic, pour ne pas consommer les données mobiles de l'élève.
 */
@Component({
  selector: 'app-medias-lecon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (adresseVideo(); as adresse) {
      <section class="medias-bloc" aria-labelledby="titre-video">
        <h2 id="titre-video">Vidéo de la leçon</h2>
        @if (videoOuverte()) {
          <div class="video">
            <iframe
              [src]="adresse"
              title="Vidéo de la leçon"
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
            ></iframe>
          </div>
        } @else {
          <button class="bouton" type="button" (click)="videoOuverte.set(true)">
            ▶ Regarder la vidéo
          </button>
          <p class="aide">La vidéo utilise vos données mobiles : préférez le Wi-Fi si possible.</p>
        }
      </section>
    }

    @if (documents().length > 0) {
      <section class="medias-bloc" aria-labelledby="titre-documents">
        <h2 id="titre-documents">Documents PDF</h2>
        <ul class="documents">
          @for (document of documents(); track document.id) {
            <li>
              <span class="documents__titre">
                {{ document.titre }}
                <span class="aide">(PDF, {{ taille(document.taille) }})</span>
              </span>
              <span class="documents__actions">
                <a
                  [href]="'/api/documents/' + document.id"
                  target="_blank"
                  rel="noopener"
                  [attr.aria-label]="'Ouvrir ' + document.titre + ' (nouvel onglet)'"
                  >Ouvrir</a
                >
                <a
                  [href]="'/api/documents/' + document.id + '?telecharger=1'"
                  download
                  [attr.aria-label]="'Télécharger ' + document.titre"
                  >Télécharger</a
                >
              </span>
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .medias-bloc {
      margin-block: 1.5rem;
    }
    .medias-bloc h2 {
      font-size: 1.15rem;
      margin-block-end: 0.75rem;
    }
    .video {
      position: relative;
      aspect-ratio: 16 / 9;
      border-radius: 0.5rem;
      overflow: hidden;
      background: #000;
    }
    .video iframe {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      border: 0;
    }
    .documents {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 0.5rem;
    }
    .documents li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
      padding: 0.75rem 1rem;
      border: 1px solid var(--jt-bordure, #d0d5dd);
      border-radius: 0.5rem;
    }
    .documents__titre {
      font-weight: 600;
    }
    .documents__titre .aide {
      font-weight: 400;
    }
    .documents__actions {
      display: flex;
      gap: 1rem;
    }
    .documents__actions a {
      min-block-size: 44px;
      display: inline-flex;
      align-items: center;
    }
  `,
})
export class MediasLecon {
  readonly videoYoutubeId = input<string | null>(null);
  readonly documents = input<DocumentLecon[]>([]);

  private readonly sanitizer = inject(DomSanitizer);

  protected readonly videoOuverte = signal(false);

  /** Adresse « youtube-nocookie » (pas de cookie de suivi avant la lecture). */
  protected readonly adresseVideo = computed<SafeResourceUrl | null>(() => {
    const id = this.videoYoutubeId();
    if (!id || !ID_YOUTUBE.test(id)) {
      return null;
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    );
  });

  protected taille(octets: number): string {
    return tailleLisible(octets);
  }
}
