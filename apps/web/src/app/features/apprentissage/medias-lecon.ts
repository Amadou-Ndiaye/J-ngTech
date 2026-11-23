import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { DocumentLecon } from './apprentissage';
import { CartePdf } from './carte-pdf';
import { CarteVideo, idYoutubeValide } from './carte-video';

/** Vidéo YouTube et documents PDF d'une leçon, chacun dans sa carte. */
@Component({
  selector: 'app-medias-lecon',
  imports: [CarteVideo, CartePdf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (videoValide()) {
      <section class="medias-bloc" aria-labelledby="titre-video">
        <h2 i18n="@@mediasLecon.videoLecon" id="titre-video">Vidéo de la leçon</h2>
        <app-carte-video [youtubeId]="videoYoutubeId()" [titre]="titre()" />
      </section>
    }

    @if (documents().length > 0) {
      <section class="medias-bloc" aria-labelledby="titre-documents">
        <h2 i18n="@@mediasLecon.documentsPdf" id="titre-documents">Documents PDF</h2>
        <ul class="documents">
          @for (document of documents(); track document.id) {
            <li><app-carte-pdf [document]="document" /></li>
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

    app-carte-video {
      max-inline-size: 40rem;
    }

    .documents {
      display: grid;
      gap: 0.75rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    @media (min-width: 40rem) {
      .documents {
        grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
      }
    }
  `,
})
export class MediasLecon {
  readonly videoYoutubeId = input<string | null>(null);
  readonly documents = input<DocumentLecon[]>([]);
  /** Titre de la leçon, repris sur la carte vidéo. */
  readonly titre = input($localize`:@@mediasLecon.videoLecon:Vidéo de la leçon`);

  protected readonly videoValide = computed(() => idYoutubeValide(this.videoYoutubeId()));
}
