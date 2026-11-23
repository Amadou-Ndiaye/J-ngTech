import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Compétence visée par une matière à un niveau. */
export interface Competence {
  code: string | null;
  libelle: string;
}

/** Liste « Compétences visées » d'un cours (page matière et fiche publique). */
@Component({
  selector: 'app-competences',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="competences">
      @for (c of competences(); track $index) {
        <li>
          @if (c.code) {
            <span class="code">{{ c.code }}</span>
          }
          <span>{{ c.libelle }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    .competences {
      display: grid;
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    li {
      display: flex;
      align-items: baseline;
      gap: 0.625rem;
      padding: 0.625rem 0.875rem;
      background: var(--jt-vert-pale);
      border-radius: 0.75rem;
    }

    .code {
      flex: none;
      font-weight: 700;
      color: var(--jt-vert-fonce);
    }
  `,
})
export class Competences {
  readonly competences = input.required<Competence[]>();
}
