import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Confidentialite } from './confidentialite';

describe('Politique de confidentialité', () => {
  it('explique les cookies, dont celui de « Rester connecté »', async () => {
    TestBed.configureTestingModule({ imports: [Confidentialite], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Confidentialite);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;

    const titre = [...page.querySelectorAll('h2')].find((h) => h.textContent?.trim() === 'Cookies');
    expect(titre).toBeDefined();
    expect(page.textContent).toContain('Rester connecté');
    expect(page.textContent).toContain('10 mois');
    expect(page.textContent).toContain('ni cookie publicitaire ni mesure d');
  });
});
