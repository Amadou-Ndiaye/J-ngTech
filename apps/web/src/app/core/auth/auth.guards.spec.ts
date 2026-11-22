import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { connecteGuard, visiteurGuard } from './auth.guards';
import { AuthService } from './auth.service';

function executer(garde: typeof connecteGuard) {
  return TestBed.runInInjectionContext(() =>
    garde({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
}

function url(resultat: unknown): string {
  return TestBed.inject(Router).serializeUrl(resultat as UrlTree);
}

describe('Gardes de navigation', () => {
  const connecte = signal(false);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { estConnecte: connecte } }],
    });
  });

  it('connecteGuard laisse passer un apprenant connecté', () => {
    connecte.set(true);
    expect(executer(connecteGuard)).toBe(true);
  });

  it('connecteGuard renvoie un visiteur vers /connexion', () => {
    connecte.set(false);
    expect(url(executer(connecteGuard))).toBe('/connexion');
  });

  it('visiteurGuard laisse passer un visiteur', () => {
    connecte.set(false);
    expect(executer(visiteurGuard)).toBe(true);
  });

  it('visiteurGuard renvoie un apprenant connecté vers /mon-compte', () => {
    connecte.set(true);
    expect(url(executer(visiteurGuard))).toBe('/mon-compte');
  });
});
