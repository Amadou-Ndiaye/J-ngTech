import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { DELAI_BARRE_MS, EtatNavigation } from './etat-navigation';

@Component({ template: 'Page ouverte' })
class PageTest {}

const attendre = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('État de la navigation', () => {
  let terminerChargement: (() => void) | undefined;
  let connexionCoupee = true;

  async function afficher() {
    TestBed.configureTestingModule({
      imports: [EtatNavigation],
      providers: [
        provideRouter([
          { path: 'rapide', component: PageTest },
          {
            path: 'lente',
            loadComponent: () =>
              new Promise<typeof PageTest>(
                (resolve) => (terminerChargement = () => resolve(PageTest)),
              ),
          },
          {
            path: 'cassee',
            loadComponent: () =>
              connexionCoupee
                ? Promise.reject(new Error('Failed to fetch dynamically imported module'))
                : Promise.resolve(PageTest),
          },
        ]),
      ],
    });
    const fixture = TestBed.createComponent(EtatNavigation);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement, router: TestBed.inject(Router) };
  }

  it('n’affiche rien quand la page s’ouvre vite', async () => {
    const { fixture, page, router } = await afficher();

    await router.navigateByUrl('/rapide');
    await attendre(DELAI_BARRE_MS + 50);
    await fixture.whenStable();

    expect(page.querySelector('[role="progressbar"]')).toBeNull();
    expect(page.querySelector('[role="alert"]')).toBeNull();
  });

  it('montre une barre de chargement quand la page tarde, puis la retire', async () => {
    const { fixture, page, router } = await afficher();

    const navigation = router.navigateByUrl('/lente');
    await attendre(DELAI_BARRE_MS + 50);
    // Navigation encore en cours : on affiche sans attendre qu'elle se termine.
    fixture.detectChanges();
    expect(page.querySelector('[role="progressbar"]')?.getAttribute('aria-label')).toBe(
      'Chargement de la page',
    );
    expect(page.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Chargement de la page…',
    );

    terminerChargement!();
    await navigation;
    await fixture.whenStable();
    expect(page.querySelector('[role="progressbar"]')).toBeNull();
  });

  it('explique l’échec (hors ligne) et permet de réessayer', async () => {
    connexionCoupee = true;
    const { fixture, page, router } = await afficher();

    await router.navigateByUrl('/cassee').catch(() => undefined);
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'Vérifiez votre connexion internet',
    );
    expect(page.querySelector('[role="progressbar"]')).toBeNull();

    connexionCoupee = false;
    page.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await attendre(0);
    await fixture.whenStable();
    expect(router.url).toBe('/cassee');
    expect(page.querySelector('[role="alert"]')).toBeNull();
  });
});
