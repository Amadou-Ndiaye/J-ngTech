import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { tailleLisible } from '../../core/format/taille';
import { DocumentLecon } from './apprentissage';
import { LIBELLES } from '../../core/i18n/libelles';

/** Carte d'un document PDF : icône, titre, taille, puis « Ouvrir » et « Télécharger ». */
@Component({
  selector: 'app-carte-pdf',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let d = document();
    <article class="boite">
      <div class="icone" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
        </svg>
        <span i18n="@@cartePdf.pdf">PDF</span>
      </div>
      <div class="corps">
        <h3>{{ d.titre }}</h3>
        <p i18n="@@cartePdf.pdf2" class="aide">(PDF, {{ taille() }})</p>
        <p i18n="@@cartePdf.ouvrirTelecharger" class="actions">
          <a
            class="action"
            [href]="adresse()"
            target="_blank"
            rel="noopener"
            [attr.aria-label]="libelle.ouvrirPdf(d.titre)"
            >Ouvrir</a
          >
          <a
            class="action action--pleine"
            [href]="adresse() + '?telecharger=1'"
            download
            [attr.aria-label]="libelle.telechargerPdf(d.titre)"
            >Télécharger</a
          >
        </p>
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
      gap: 1rem;
      height: 100%;
      padding: 1rem;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: var(--jt-rayon-carte);
      box-shadow: var(--jt-ombre-carte);
      transition: border-color 0.2s;
    }

    .boite:hover {
      border-color: rgb(11 93 59 / 35%);
    }

    .icone {
      display: grid;
      flex: none;
      place-items: center;
      align-content: center;
      gap: 0.125rem;
      inline-size: 3.5rem;
      block-size: 4.25rem;
      color: #9f1d1d;
      background: #fdecec;
      border-radius: 0.75rem;
    }

    .icone svg {
      inline-size: 1.75rem;
      block-size: 1.75rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linejoin: round;
    }

    .icone span {
      font-size: 0.6875rem;
      font-weight: 800;
      letter-spacing: 0.05em;
    }

    .corps {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }

    h3 {
      margin: 0;
      font-size: 1rem;
      overflow-wrap: anywhere;
    }

    .aide {
      margin: 0.125rem 0 0;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: auto 0 0;
      padding-top: 0.75rem;
    }

    .action {
      display: inline-flex;
      align-items: center;
      min-block-size: 2.75rem;
      padding: 0 1rem;
      font-weight: 700;
      color: var(--jt-vert-fonce);
      text-decoration: none;
      border: 1px solid var(--jt-vert);
      border-radius: 999px;
    }

    .action:hover {
      background: var(--jt-vert-pale);
    }

    .action--pleine {
      color: var(--jt-blanc);
      background: var(--jt-vert);
    }

    .action--pleine:hover {
      background: var(--jt-vert-fonce);
    }
  `,
})
export class CartePdf {
  protected readonly libelle = LIBELLES;
  readonly document = input.required<DocumentLecon>();
  /** Adresse du PDF ; par défaut, celle d'un document de leçon. */
  readonly lien = input<string>();
  protected readonly adresse = computed(
    () => this.lien() ?? `/api/documents/${this.document().id}`,
  );

  protected readonly taille = computed(() => tailleLisible(this.document().taille));
}
