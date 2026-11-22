import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CsrfService } from '../api/csrf.service';
import { Cloche } from './cloche';
import { NotificationInterne } from './notifications.service';

const AVIS: NotificationInterne[] = [
  {
    id: 'a',
    genre: 'premium_expire',
    titre: 'Votre Premium se termine bientôt',
    message: 'Votre accès Premium se termine le 30/11/2026.',
    lien: '/premium',
    lue: false,
    date: '2026-11-22T10:00:00+00:00',
  },
  {
    id: 'b',
    genre: 'nouvelles_lecons',
    titre: 'Nouvelle leçon en Mathématiques',
    message: '« Thalès » vient d’être ajoutée à votre parcours.',
    lien: '/matieres/4',
    lue: true,
    date: '2026-11-20T10:00:00+00:00',
  },
];

async function preparer() {
  TestBed.configureTestingModule({
    imports: [Cloche],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: CsrfService, useValue: { preparer: () => Promise.resolve() } },
    ],
  });
  const fixture = TestBed.createComponent(Cloche);
  const http = TestBed.inject(HttpTestingController);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  const bouton = element.querySelector<HTMLButtonElement>('button.cloche')!;
  return { fixture, http, element, bouton };
}

async function ouvrir(
  ctx: Awaited<ReturnType<typeof preparer>>,
  liste: NotificationInterne[],
  nonLues: number,
) {
  ctx.bouton.click();
  await ctx.fixture.whenStable();
  ctx.http.expectOne('/api/moi/notifications').flush({ data: liste, non_lues: nonLues });
  await new Promise((r) => setTimeout(r));
  await ctx.fixture.whenStable();
}

describe('Cloche des notifications', () => {
  it('ouvre le panneau et affiche les notifications non lues', async () => {
    const ctx = await preparer();
    expect(ctx.bouton.getAttribute('aria-expanded')).toBe('false');

    await ouvrir(ctx, AVIS, 1);

    expect(ctx.bouton.getAttribute('aria-expanded')).toBe('true');
    expect(ctx.bouton.getAttribute('aria-label')).toBe('Notifications, 1 non lue');
    expect(ctx.element.querySelector('.pastille')?.textContent?.trim()).toBe('1');
    const elements = ctx.element.querySelectorAll('li');
    expect(elements.length).toBe(2);
    expect(elements[0].classList).toContain('non-lue');
    expect(elements[0].textContent).toContain('Non lue');
    expect(elements[0].querySelector('a')?.getAttribute('href')).toBe('/premium');
  });

  it('affiche un message quand il n’y a rien', async () => {
    const ctx = await preparer();
    await ouvrir(ctx, [], 0);

    expect(ctx.element.textContent).toContain("Aucune notification pour l'instant.");
    expect(ctx.element.querySelector('.pastille')).toBeNull();
  });

  it('tout marquer comme lu', async () => {
    const ctx = await preparer();
    await ouvrir(ctx, AVIS, 1);

    ctx.element.querySelector<HTMLButtonElement>('.tout-lire')!.click();
    await new Promise((r) => setTimeout(r));
    ctx.http
      .expectOne('/api/moi/notifications/tout-lire')
      .flush(null, { status: 204, statusText: '' });
    await ctx.fixture.whenStable();

    expect(ctx.element.querySelector('.pastille')).toBeNull();
    expect(ctx.element.querySelector('li.non-lue')).toBeNull();
  });

  it('Échap referme le panneau et rend le focus à la cloche', async () => {
    const ctx = await preparer();
    await ouvrir(ctx, AVIS, 1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await ctx.fixture.whenStable();

    expect(ctx.element.querySelector('#panneau-notifications')).toBeNull();
    expect(document.activeElement).toBe(ctx.bouton);
  });

  it('une réponse arrivée après « Tout marquer comme lu » ne l’annule pas', async () => {
    const ctx = await preparer();
    await ouvrir(ctx, AVIS, 1);
    ctx.bouton.click(); // fermer
    await ctx.fixture.whenStable();

    // Réouverture : la liste se recharge, l'élève clique aussitôt sur « Tout marquer comme lu ».
    ctx.bouton.click();
    await ctx.fixture.whenStable();
    const rechargement = ctx.http.expectOne('/api/moi/notifications');
    ctx.element.querySelector<HTMLButtonElement>('.tout-lire')!.click();
    rechargement.flush({ data: AVIS, non_lues: 1 });
    await new Promise((r) => setTimeout(r));
    await ctx.fixture.whenStable();

    expect(ctx.element.querySelector('.pastille')).toBeNull();
    ctx.http.expectOne('/api/moi/notifications/tout-lire');
  });
});
