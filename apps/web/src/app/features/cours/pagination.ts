import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LIBELLES } from '../../core/i18n/libelles';

/**
 * Pagination numérotée : de vrais liens (?page=N), donc le bouton « retour »
 * du navigateur et le partage d'adresse fonctionnent.
 */
@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (pages() > 1) {
      <nav aria-label="Pages du catalogue" i18n-aria-label="@@pagination.pagesCatalogue">
        <ul>
          <li>
            @if (page() > 1) {
              <a
                i18n="@@pagination.precedent"
                [routerLink]="[]"
                [queryParams]="{ page: versPage(page() - 1) }"
                queryParamsHandling="merge"
                [fragment]="ancre()"
                rel="prev"
              >
                <span aria-hidden="true">‹</span> Précédent
              </a>
            }
          </li>
          @for (n of numeros(); track n) {
            <li>
              <a
                [routerLink]="[]"
                [queryParams]="{ page: versPage(n) }"
                queryParamsHandling="merge"
                [fragment]="ancre()"
                [attr.aria-current]="n === page() ? 'page' : null"
                [attr.aria-label]="libelle.page(n)"
              >
                {{ n }}
              </a>
            </li>
          }
          <li>
            @if (page() < pages()) {
              <a
                i18n="@@pagination.suivant"
                [routerLink]="[]"
                [queryParams]="{ page: versPage(page() + 1) }"
                queryParamsHandling="merge"
                [fragment]="ancre()"
                rel="next"
              >
                Suivant <span aria-hidden="true">›</span>
              </a>
            }
          </li>
        </ul>
      </nav>
    }
  `,
  styles: `
    ul {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.375rem;
      margin: 2rem 0 0;
      padding: 0;
      list-style: none;
    }

    a {
      display: grid;
      place-items: center;
      min-width: 2.75rem;
      min-height: 2.75rem;
      padding-inline: 0.75rem;
      font-weight: 600;
      color: var(--jt-texte);
      text-decoration: none;
      background: var(--jt-blanc);
      border: 1px solid var(--jt-bordure);
      border-radius: var(--jt-rayon);
    }

    a:hover {
      color: var(--jt-vert);
      border-color: var(--jt-vert);
    }

    a[aria-current='page'] {
      color: var(--jt-blanc);
      background: var(--jt-vert);
      border-color: var(--jt-vert);
    }
  `,
})
export class Pagination {
  protected readonly libelle = LIBELLES;
  /** Page affichée (à partir de 1). */
  readonly page = input.required<number>();
  readonly pages = input.required<number>();
  /** Section vers laquelle revenir après le changement de page. */
  readonly ancre = input<string>();

  protected readonly numeros = computed(() =>
    Array.from({ length: this.pages() }, (_, i) => i + 1),
  );

  /** La page 1 n'apparaît pas dans l'adresse. */
  protected versPage(n: number): number | null {
    return n > 1 ? n : null;
  }
}
