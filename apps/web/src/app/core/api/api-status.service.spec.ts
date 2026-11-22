import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ApiHealth, ApiStatusService } from './api-status.service';

describe('ApiStatusService', () => {
  let service: ApiStatusService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiStatusService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('appelle GET /api/health et renvoie la réponse', () => {
    const reponse: ApiHealth = { status: 'ok', app: 'JàngTech API', database: 'ok' };
    let recu: ApiHealth | undefined;

    service.getHealth().subscribe((health) => (recu = health));

    const requete = httpTesting.expectOne('/api/health');
    expect(requete.request.method).toBe('GET');
    requete.flush(reponse);

    expect(recu).toEqual(reponse);
  });
});
