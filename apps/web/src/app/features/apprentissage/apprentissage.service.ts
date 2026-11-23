import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CsrfService } from '../../core/api/csrf.service';
import { PageExercice, PageLecon, PageMatiere, PageSujet, ResultatExercice } from './apprentissage';

interface Reponse<T> {
  data: T;
}

/** Matières, leçons et exercices de l'apprenant. */
@Injectable({ providedIn: 'root' })
export class ApprentissageService {
  private readonly http = inject(HttpClient);
  private readonly csrf = inject(CsrfService);

  async matiere(id: number): Promise<PageMatiere> {
    return (await firstValueFrom(this.http.get<Reponse<PageMatiere>>(`/api/matieres/${id}`))).data;
  }

  async lecon(id: number): Promise<PageLecon> {
    return (await firstValueFrom(this.http.get<Reponse<PageLecon>>(`/api/lecons/${id}`))).data;
  }

  async sujet(id: number): Promise<PageSujet> {
    return (await firstValueFrom(this.http.get<Reponse<PageSujet>>(`/api/sujets/${id}`))).data;
  }

  async terminerLecon(id: number): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.post(`/api/lecons/${id}/terminee`, {}));
  }

  async exercice(id: number): Promise<PageExercice> {
    return (await firstValueFrom(this.http.get<Reponse<PageExercice>>(`/api/exercices/${id}`)))
      .data;
  }

  /** reponses : numéro du choix (à partir de 1) par identifiant de question. */
  async repondre(id: number, reponses: Record<number, number>): Promise<ResultatExercice> {
    await this.csrf.preparer();
    const reponse = await firstValueFrom(
      this.http.post<Reponse<ResultatExercice>>(`/api/exercices/${id}/tentatives`, { reponses }),
    );
    return reponse.data;
  }
}
