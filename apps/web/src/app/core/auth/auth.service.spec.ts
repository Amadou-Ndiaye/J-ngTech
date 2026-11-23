import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';
import { Utilisateur } from './utilisateur';

const AWA: Utilisateur = {
  id: 1,
  prenom: 'Awa',
  nom: 'Diop',
  telephone: '+221771234567',
  email: null,
  role: 'apprenant',
  est_mineur: false,
  a_un_parcours: false,
  premium_jusqu_au: null,
};

/** Laisse les promesses en attente avancer jusqu'à la requête HTTP suivante. */
const attendre = () => new Promise((resolve) => setTimeout(resolve));

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('est visiteur au départ', () => {
    expect(service.estConnecte()).toBe(false);
    expect(service.utilisateur()).toBeNull();
  });

  it("charge l'utilisateur quand une session est ouverte", async () => {
    const chargement = service.chargerUtilisateur();
    http.expectOne('/api/moi').flush({ data: AWA });
    await chargement;

    expect(service.utilisateur()).toEqual(AWA);
    expect(service.estConnecte()).toBe(true);
  });

  it("reste visiteur si l'API répond 401", async () => {
    const chargement = service.chargerUtilisateur();
    http
      .expectOne('/api/moi')
      .flush({ message: 'Vous devez être connecté.' }, { status: 401, statusText: 'Unauthorized' });
    await chargement;

    expect(service.estConnecte()).toBe(false);
  });

  it('récupère le cookie CSRF avant de se connecter', async () => {
    const connexion = service.connecter('771234567', 'motdepasse1');

    http.expectOne('/sanctum/csrf-cookie').flush(null, { status: 204, statusText: 'No Content' });
    await attendre();

    const requete = http.expectOne('/api/connexion');
    expect(requete.request.method).toBe('POST');
    expect(requete.request.body).toEqual({
      identifiant: '771234567',
      password: 'motdepasse1',
      rester_connecte: true,
    });
    requete.flush({ data: AWA });
    await connexion;

    expect(service.utilisateur()).toEqual(AWA);
  });

  it('transmet le choix de ne pas rester connecté (téléphone partagé)', async () => {
    const connexion = service.connecter('771234567', 'motdepasse1', false);

    http.expectOne('/sanctum/csrf-cookie').flush(null, { status: 204, statusText: 'No Content' });
    await attendre();
    const requete = http.expectOne('/api/connexion');
    expect(requete.request.body.rester_connecte).toBe(false);
    requete.flush({ data: AWA });
    await connexion;
  });

  it("n'enregistre pas d'utilisateur si la connexion échoue", async () => {
    const connexion = service.connecter('771234567', 'mauvais1');

    http.expectOne('/sanctum/csrf-cookie').flush(null, { status: 204, statusText: 'No Content' });
    await attendre();
    http
      .expectOne('/api/connexion')
      .flush(
        { errors: { identifiant: ['Incorrect'] } },
        { status: 422, statusText: 'Unprocessable' },
      );

    await expect(connexion).rejects.toBeTruthy();
    expect(service.estConnecte()).toBe(false);
  });

  it('oublie l’utilisateur après la suppression du compte', async () => {
    const chargement = service.chargerUtilisateur();
    http.expectOne('/api/moi').flush({ data: AWA });
    await chargement;

    const suppression = service.supprimerCompte('motdepasse1');
    http.expectOne('/sanctum/csrf-cookie').flush(null, { status: 204, statusText: 'No Content' });
    await attendre();

    const requete = http.expectOne('/api/moi');
    expect(requete.request.method).toBe('DELETE');
    expect(requete.request.body).toEqual({ password: 'motdepasse1' });
    requete.flush(null, { status: 204, statusText: 'No Content' });
    await suppression;

    expect(service.estConnecte()).toBe(false);
  });
});
