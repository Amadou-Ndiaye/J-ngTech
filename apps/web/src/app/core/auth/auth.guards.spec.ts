import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { adminGuard, connecteGuard, parcoursGuard, visiteurGuard } from './auth.guards';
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
  const admin = signal(false);
  const parcours = signal(false);

  beforeEach(() => {
    connecte.set(false);
    admin.set(false);
    parcours.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            estConnecte: connecte,
            estAdmin: admin,
            aUnParcours: parcours,
            pageDArrivee: computed(() => (admin() ? '/admin' : '/catalogue')),
          },
        },
      ],
    });
  });

  it('connecteGuard laisse passer un apprenant connecté', () => {
    connecte.set(true);
    expect(executer(connecteGuard)).toBe(true);
  });

  it('connecteGuard renvoie un visiteur vers /connexion', () => {
    expect(url(executer(connecteGuard))).toBe('/connexion');
  });

  it('visiteurGuard laisse passer un visiteur', () => {
    expect(executer(visiteurGuard)).toBe(true);
  });

  it('visiteurGuard renvoie un apprenant connecté vers ses matières', () => {
    connecte.set(true);
    expect(url(executer(visiteurGuard))).toBe('/catalogue');
  });

  it('visiteurGuard renvoie un administrateur connecté vers son tableau de bord', () => {
    connecte.set(true);
    admin.set(true);
    expect(url(executer(visiteurGuard))).toBe('/admin');
  });

  it("adminGuard laisse passer l'administrateur", () => {
    connecte.set(true);
    admin.set(true);
    expect(executer(adminGuard)).toBe(true);
  });

  it("adminGuard renvoie un apprenant vers l'accueil", () => {
    connecte.set(true);
    expect(url(executer(adminGuard))).toBe('/');
  });

  it('adminGuard renvoie un visiteur vers /connexion', () => {
    expect(url(executer(adminGuard))).toBe('/connexion');
  });

  it('parcoursGuard laisse passer un apprenant qui a défini son parcours', () => {
    connecte.set(true);
    parcours.set(true);
    expect(executer(parcoursGuard)).toBe(true);
  });

  it('parcoursGuard envoie un apprenant sans parcours vers /mon-parcours', () => {
    connecte.set(true);
    expect(url(executer(parcoursGuard))).toBe('/mon-parcours');
  });

  it('parcoursGuard renvoie un visiteur vers /connexion', () => {
    expect(url(executer(parcoursGuard))).toBe('/connexion');
  });
});
