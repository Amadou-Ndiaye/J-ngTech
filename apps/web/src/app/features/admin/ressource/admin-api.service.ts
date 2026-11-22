import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CsrfService } from '../../../core/api/csrf.service';
import { ElementAdmin } from './ressource';

interface Reponse<T> {
  data: T;
}

function contientUnFichier(donnees: Record<string, unknown>): boolean {
  return Object.values(donnees).some((valeur) => valeur instanceof File);
}

/** Données en multipart (les valeurs vides ne sont pas envoyées). */
export function enFormulaire(donnees: Record<string, unknown>): FormData {
  const formulaire = new FormData();
  for (const [cle, valeur] of Object.entries(donnees)) {
    if (valeur instanceof File) {
      formulaire.append(cle, valeur);
    } else if (valeur !== null && valeur !== undefined) {
      formulaire.append(cle, typeof valeur === 'boolean' ? (valeur ? '1' : '0') : String(valeur));
    }
  }
  return formulaire;
}

function enCorps(donnees: Record<string, unknown>): Record<string, unknown> | FormData {
  return contientUnFichier(donnees) ? enFormulaire(donnees) : donnees;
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
    await firstValueFrom(this.http.post(`/api/admin/${endpoint}`, enCorps(donnees)));
  }

  async modifier(endpoint: string, id: number, donnees: Record<string, unknown>): Promise<void> {
    await this.csrf.preparer();
    const adresse = `/api/admin/${endpoint}/${id}`;
    if (contientUnFichier(donnees)) {
      // PHP ne lit pas les fichiers d'un PUT : on envoie un POST que Laravel traite comme un PUT.
      const formulaire = enFormulaire(donnees);
      formulaire.append('_method', 'PUT');
      await firstValueFrom(this.http.post(adresse, formulaire));
    } else {
      await firstValueFrom(this.http.put(adresse, donnees));
    }
  }

  async supprimer(endpoint: string, id: number): Promise<void> {
    await this.csrf.preparer();
    await firstValueFrom(this.http.delete(`/api/admin/${endpoint}/${id}`));
  }
}
