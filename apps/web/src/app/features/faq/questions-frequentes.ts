import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { lireErreursApi } from '../../core/api/erreurs-api';
import { CONTACT } from '../../core/contact';

export interface QuestionFrequente {
  id: number;
  question: string;
  reponse: string;
}

/** Page publique « Questions fréquentes » (contenu modifiable dans l'administration). */
@Component({
  selector: 'app-questions-frequentes',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page">
      <h1 i18n="@@questionsFrequentes.questionsFrequentes">Questions fréquentes</h1>
      <p i18n="@@questionsFrequentes.reponsesQuestionsOnNous">
        Les réponses aux questions que l'on nous pose le plus souvent.
      </p>

      @if (chargement()) {
        <p i18n="@@questionsFrequentes.chargement" role="status">Chargement…</p>
      } @else if (erreur(); as message) {
        <p class="alerte" role="alert">{{ message }}</p>
      } @else {
        <div class="faq">
          @for (q of questions(); track q.id) {
            <details>
              <summary>{{ q.question }}</summary>
              <p>{{ q.reponse }}</p>
            </details>
          }
        </div>
      }

      <h2 i18n="@@questionsFrequentes.vousNeTrouvezPas">
        Vous ne trouvez pas votre réponse&nbsp;?
      </h2>
      <p i18n="@@questionsFrequentes.ecrivezNousPoserQuestion">
        Écrivez-nous :
        <a [href]="lienWhatsapp" target="_blank" rel="noopener">poser une question sur WhatsApp</a>.
        Voir aussi la page <a routerLink="/premium">Gratuit et Premium</a>.
      </p>
    </section>
  `,
  styles: `
    .faq {
      display: grid;
      gap: 0.5rem;
      margin-block: 1.5rem;
    }

    details {
      padding: 0.75rem 1rem;
      background: #fff;
      border: 1px solid var(--jt-bordure);
      border-radius: 0.75rem;
    }

    details[open] {
      border-color: var(--jt-vert);
    }

    summary {
      min-block-size: 44px;
      display: flex;
      align-items: center;
      font-weight: 600;
      cursor: pointer;
    }

    details p {
      margin: 0.5rem 0 0;
      white-space: pre-line;
    }
  `,
})
export class QuestionsFrequentes implements OnInit {
  private readonly http = inject(HttpClient);

  protected readonly questions = signal<QuestionFrequente[]>([]);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly lienWhatsapp = CONTACT.whatsappLien;

  async ngOnInit(): Promise<void> {
    try {
      const reponse = await firstValueFrom(
        this.http.get<{ data: QuestionFrequente[] }>('/api/questions-frequentes'),
      );
      this.questions.set(reponse.data);
    } catch (erreur) {
      this.erreur.set(lireErreursApi(erreur).general);
    } finally {
      this.chargement.set(false);
    }
  }
}
