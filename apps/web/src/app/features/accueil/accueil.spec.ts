import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Accueil } from './accueil';

describe('Accueil', () => {
  let fixture: ComponentFixture<Accueil>;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Accueil],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Accueil);
  });

  afterEach(() => httpTesting.verify());

  function statut(): string {
    return fixture.nativeElement.querySelector('[role="status"]')?.textContent ?? '';
  }

  it('affiche un message de chargement avant la réponse', async () => {
    await fixture.whenStable();
    expect(statut()).toContain("Vérification de la connexion à l'API");

    httpTesting.expectOne('/api/health').flush({ status: 'ok', app: 'x', database: 'ok' });
  });

  it("affiche un succès quand l'API et la base répondent", async () => {
    httpTesting
      .expectOne('/api/health')
      .flush({ status: 'ok', app: 'JàngTech API', database: 'ok' });
    await fixture.whenStable();

    expect(statut()).toContain("L'API et la base de données répondent");
  });

  it('signale une base de données inaccessible (HTTP 503)', async () => {
    httpTesting
      .expectOne('/api/health')
      .flush(
        { status: 'error', app: 'JàngTech API', database: 'error' },
        { status: 503, statusText: 'Service Unavailable' },
      );
    await fixture.whenStable();

    expect(statut()).toContain('la base de données est inaccessible');
  });

  it('signale une API qui ne répond pas', async () => {
    httpTesting
      .expectOne('/api/health')
      .error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });
    await fixture.whenStable();

    expect(statut()).toContain("L'API ne répond pas");
  });
});
