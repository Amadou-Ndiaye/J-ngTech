import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CsrfService } from '../../../core/api/csrf.service';
import { ElementAdmin } from './ressource';

interface Reponse<T> {
  data: T;
}

/** Appels génériques à l'API d'administration : /api/admin/{endpoint}. */
@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly csrf = inject(CsrfService);

  async lister(endpoint: string): Promise<ElementAdmin[]> {
    const reponse = await firstValueFrom(
      this.http.get<Reponse<ElementAdmin[]>>(`/api/admin/${endpoint}`),
    );
    return reponse.data;
  }

  async creer(endpoint: string, donnees: Record<string, unknown>): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.post(`/api/admin/${endpoint}`, donnees));
  }

  async modifier(endpoint: string, id: number, donnees: Record<string, unknown>): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.put(`/api/admin/${endpoint}/${id}`, donnees));
  }

  async supprimer(endpoint: string, id: number): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.delete(`/api/admin/${endpoint}/${id}`));
  }
}
