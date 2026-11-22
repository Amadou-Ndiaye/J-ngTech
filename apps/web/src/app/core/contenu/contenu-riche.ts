import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { rendreContenu } from './rendu-contenu';

/**
 * Affiche un texte de leçon ou d'exercice, formules KaTeX comprises.
 * La feuille de style de KaTeX n'est téléchargée qu'au premier affichage.
 */
@Component({
  selector: 'app-contenu-riche',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="contenu-riche" [innerHTML]="html()"></div>`,
})
export class ContenuRiche {
  readonly texte = input.required<string>();

  private readonly sanitizer = inject(DomSanitizer);

  // Le texte est échappé par rendreContenu ; seul le HTML de KaTeX est conservé tel quel.
  protected readonly html = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(rendreContenu(this.texte())),
  );

  constructor() {
    chargerStyleKatex(inject(DOCUMENT));
  }
}

function chargerStyleKatex(document: Document): void {
  if (document.getElementById('style-katex')) {
    return;
  }
  const lien = document.createElement('link');
  lien.id = 'style-katex';
  lien.rel = 'stylesheet';
  lien.href = 'katex.css';
  document.head.appendChild(lien);
}
