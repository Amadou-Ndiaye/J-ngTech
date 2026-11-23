import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { lireErreursApi } from '../../core/api/erreurs-api';
import { ContenuRiche } from '../../core/contenu/contenu-riche';
import {
  Correction,
  PageExercice,
  QuestionExercice,
  ResultatExercice,
  libelleMaitrise,
} from './apprentissage';
import { ApprentissageService } from './apprentissage.service';
import { ErreurContenu, lireErreurContenu } from './erreur-contenu';
import { StatutContenu } from './statut-contenu';

/**
 * Un quiz : l'apprenant choisit ses réponses, les envoie et voit sa note et la correction.
 * Les réponses sont gardées sur le téléphone tant qu'elles ne sont pas envoyées :
 * une coupure de connexion ne les fait pas perdre.
 */
@Component({
  selector: 'app-exercice',
  imports: [RouterLink, ContenuRiche, StatutContenu],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './exercice.html',
})
export class Exercice {
  readonly id = input.required<string>();

  private readonly service = inject(ApprentissageService);

  protected readonly exercice = signal<PageExercice | null>(null);
  protected readonly erreur = signal<ErreurContenu | null>(null);
  protected readonly reponses = signal<Record<number, number>>({});
  protected readonly resultat = signal<ResultatExercice | null>(null);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurEnvoi = signal<string | null>(null);
  protected readonly libelleMaitrise = libelleMaitrise;

  protected readonly toutRepondu = computed(() => {
    const exercice = this.exercice();
    return !!exercice && exercice.questions.every((q) => this.reponses()[q.id] !== undefined);
  });

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => void this.charger(id));
    });
  }

  protected choisir(question: QuestionExercice, numero: number): void {
    this.reponses.update((r) => ({ ...r, [question.id]: numero }));
    this.sauvegarder();
  }

  protected async envoyer(): Promise<void> {
    const exercice = this.exercice();
    if (!exercice) {
      return;
    }
    this.envoiEnCours.set(true);
    this.erreurEnvoi.set(null);
    try {
      this.resultat.set(await this.service.repondre(exercice.id, this.reponses()));
      this.oublier();
      window.scrollTo?.({ top: 0 });
    } catch (erreur) {
      this.erreurEnvoi.set(
        erreur instanceof HttpErrorResponse && erreur.status === 0
          ? $localize`:@@exercice.connexionCoupeeReponsesSont:Connexion coupée : vos réponses sont gardées sur votre téléphone. Réessayez quand la connexion revient.`
          : lireErreursApi(erreur).general,
      );
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  protected recommencer(): void {
    this.resultat.set(null);
    this.reponses.set({});
  }

  protected correction(question: QuestionExercice): Correction | undefined {
    return this.resultat()?.corrections.find((c) => c.question_id === question.id);
  }

  private async charger(id: number): Promise<void> {
    this.exercice.set(null);
    this.resultat.set(null);
    this.erreur.set(null);
    try {
      this.exercice.set(await this.service.exercice(id));
      this.reponses.set(this.relire());
    } catch (erreur) {
      this.erreur.set(lireErreurContenu(erreur));
    }
  }

  private cle(): string {
    return `jangtech-exercice-${this.id()}`;
  }

  // Le stockage du navigateur peut être indisponible (navigation privée) : on ignore l'erreur.
  private sauvegarder(): void {
    try {
      localStorage.setItem(this.cle(), JSON.stringify(this.reponses()));
    } catch {
      /* rien à faire */
    }
  }

  private relire(): Record<number, number> {
    try {
      return JSON.parse(localStorage.getItem(this.cle()) ?? '{}') as Record<number, number>;
    } catch {
      return {};
    }
  }

  private oublier(): void {
    try {
      localStorage.removeItem(this.cle());
    } catch {
      /* rien à faire */
    }
  }
}
