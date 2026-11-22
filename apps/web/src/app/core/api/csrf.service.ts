import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/**
 * Protection CSRF de Laravel Sanctum.
 *
 * Avant toute requête qui modifie des données (POST, PUT, DELETE), on demande à
 * Laravel le cookie « XSRF-TOKEN ». Angular le renvoie ensuite automatiquement
 * dans l'en-tête « X-XSRF-TOKEN ».
 */
@Injectable({ providedIn: 'root' })
export class CsrfService {
  private readonly http = inject(HttpClient);

  async preparer(): Promise<void> {
    await firstValueFrom(this.http.get('/sanctum/csrf-cookie'));
  }
}
