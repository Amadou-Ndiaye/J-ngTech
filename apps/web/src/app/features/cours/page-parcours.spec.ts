import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { CoursPublic } from './cours';
import { PageParcours } from './page-parcours';

const CATALOGUE: CoursPublic[] = [
  {
    id: 2,
    matiere: 'Mathématiques',
    niveau: '3e',
    serie: null,
    semestre: null,
    cycle: 'moyen',
    chapitres: 2,
    lecons: 4,
    lecons_gratuites: 3,
    exercices: 3,
  },
  {
    id: 3,
    matiere: 'Mathématiques',
    niveau: 'Terminale',
    serie: 'S2',
    semestre: null,
    cycle: 'secondaire',
    chapitres: 2,
    lecons: 3,
    lecons_gratuites: 3,
    exercices: 2,
  },
];

const textes = (page: HTMLElement, selecteur: string) =>
  [...page.querySelectorAll(selecteur)].map((e) => e.textContent?.trim());

describe('PageParcours', () => {
  const utilisateur = signal<Utilisateur | null>(null);

  async function afficher(adresse: string, reponse: 'erreur' | CoursPublic[] = CATALOGUE) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(
          ['college', 'lycee', 'universite'].map((slug) => ({
            path: slug,
            data: { slug },
            component: PageParcours,
          })),
          withComponentInputBinding(),
        ),
        {
          provide: AuthService,
          useValue: {
            utilisateur,
            estAdmin: computed(() => false),
            pageDArrivee: computed(() => '/catalogue'),
          },
        },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(adresse, PageParcours);
    TestBed.tick();
    const requete = TestBed.inject(HttpTestingController).expectOne('/api/cours/catalogue');
    if (reponse === 'erreur') {
      requete.flush(null, { status: 500, statusText: 'Erreur' });
    } else {
      requete.flush({ data: reponse });
    }
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  beforeEach(() => utilisateur.set(null));

  it('présente le parcours Collège et ses classes', async () => {
    const page = await afficher('/college');

    expect(page.querySelector('h1')?.textContent).toContain('Collège');
    expect(page.textContent).toContain('Enseignement moyen');
    expect(page.textContent).toContain('Préparation au BFEM');
    expect(textes(page, '.classes li')).toEqual(['6e', '5e', '4e', '3e']);
  });

  it('range les vrais cours du parcours par classe', async () => {
    const page = await afficher('/college');

    expect(textes(page, '.classe > h3')).toEqual(['3e']);
    expect(textes(page, 'app-carte-cours h3')).toEqual(['Mathématiques']);
    expect(page.querySelector('.bientot')?.textContent).toContain('6e, 5e et 4e');
  });

  it('ne montre que les cours de son propre cycle', async () => {
    const page = await afficher('/lycee');

    expect(page.querySelector('h1')?.textContent).toContain('Lycée');
    expect(textes(page, '.classe > h3')).toEqual(['Terminale']);
    expect(page.querySelector('app-carte-cours')?.textContent).toContain('Terminale S2');
  });

  it('indique quand aucun cours du parcours n’est encore publié', async () => {
    const page = await afficher('/universite');

    expect(page.querySelectorAll('app-carte-cours')).toHaveLength(0);
    expect(page.querySelector('.bientot')?.textContent).toContain('en préparation');
  });

  it('mène au catalogue filtré et aux autres parcours', async () => {
    const page = await afficher('/college');
    const liens = [...page.querySelectorAll('a')];

    expect(
      liens.find((a) => a.textContent?.includes('Voir le catalogue'))?.getAttribute('href'),
    ).toBe('/cours?cycle=moyen');
    expect(liens.find((a) => a.textContent?.includes('Commencer'))?.getAttribute('href')).toBe(
      '/inscription',
    );
    expect(textes(page, '.autres a').map((t) => t?.replace(' →', ''))).toEqual([
      'Lycée',
      'Université',
    ]);
  });

  it("affiche un message si les cours n'ont pas pu être chargés", async () => {
    const page = await afficher('/college', 'erreur');

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('pas pu être chargés');
  });
});
