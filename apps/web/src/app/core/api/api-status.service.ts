import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** Réponse de l'endpoint `GET /api/health` de l'API Laravel. */
export interface ApiHealth {
  status: 'ok' | 'error';
  app: string;
  database: 'ok' | 'error';
}

/**
 * Interroge l'API Laravel pour vérifier qu'elle répond
 * et qu'elle est bien connectée à la base de données.
 */
@Injectable({ providedIn: 'root' })
export class ApiStatusService {
  private readonly http = inject(HttpClient);

  getHealth(): Observable<ApiHealth> {
    return this.http.get<ApiHealth>('/api/health');
  }
}
