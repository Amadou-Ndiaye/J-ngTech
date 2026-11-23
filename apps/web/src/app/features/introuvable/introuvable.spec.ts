import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { routes } from '../../app.routes';
import { Introuvable } from './introuvable';

describe('Page introuvable', () => {
  it('explique le problème et propose de repartir de l’accueil ou des cours', async () => {
    TestBed.configureTestingModule({ imports: [Introuvable], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Introuvable);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;

    expect(page.querySelector('h1')?.textContent?.trim()).toBe('Page introuvable');
    const liens = [...page.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(liens).toEqual(['/', '/cours', '/questions-frequentes']);
  });

  it('s’affiche pour une adresse inconnue, sans changer l’adresse', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/adresse-qui-n-existe-pas');

    expect(router.url).toBe('/adresse-qui-n-existe-pas');
    const route = router.routerState.snapshot.root.firstChild;
    expect(route?.routeConfig?.path).toBe('**');
    expect(route?.title).toBe('Page introuvable – JàngTech');
  });
});
