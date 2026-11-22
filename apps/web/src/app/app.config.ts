import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Permet d'appeler l'API Laravel. La protection CSRF d'Angular lit le cookie
    // « XSRF-TOKEN » posé par Laravel et le renvoie dans l'en-tête « X-XSRF-TOKEN ».
    provideHttpClient(withFetch()),
    // Au démarrage, on vérifie si l'apprenant a déjà une session ouverte.
    provideAppInitializer(() => inject(AuthService).chargerUtilisateur()),
  ],
};
