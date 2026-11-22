import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CsrfService } from '../../core/api/csrf.service';
import { AuthService } from '../../core/auth/auth.service';
import { Catalogue, ChoixParcours, Parcours, ParcoursPasse, Referentiel } from './parcours';

interface Reponse<T> {
  data: T;
}

/** Parcours de l'apprenant et catalogue qui en découle. */
@Injectable({ providedIn: 'root' })
export class ParcoursService {
  private readonly http = inject(HttpClient);
  private readonly csrf = inject(CsrfService);
  private readonly auth = inject(AuthService);

  async referentiel(): Promise<Referentiel> {
    return (await firstValueFrom(this.http.get<Reponse<Referentiel>>('/api/referentiel'))).data;
  }

  /** Le parcours actuel, ou null s'il n'est pas encore défini. */
  async monParcours(): Promise<Parcours | null> {
    return (await firstValueFrom(this.http.get<Reponse<Parcours | null>>('/api/moi/parcours')))
      .data;
  }

  async enregistrer(choix: ChoixParcours): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.put('/api/moi/parcours', choix));
    this.auth.marquerParcoursDefini();
  }

  async historique(): Promise<ParcoursPasse[]> {
    return (
      await firstValueFrom(this.http.get<Reponse<ParcoursPasse[]>>('/api/moi/parcours/historique'))
    ).data;
  }

  async retirerDeLHistorique(id: number): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.delete(`/api/moi/parcours/historique/${id}`));
  }

  async catalogue(): Promise<Catalogue> {
    return (await firstValueFrom(this.http.get<Reponse<Catalogue>>('/api/catalogue'))).data;
  }
}
