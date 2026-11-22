import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { CatalogueCours } from './catalogue-cours';
import { CoursPublic } from './cours';

function cours(id: number, autres: Partial<CoursPublic> = {}): CoursPublic {
  return {
    id,
    matiere: `Matière ${id}`,
    niveau: '3e',
    serie: null,
    semestre: null,
    cycle: 'moyen',
    chapitres: 1,
    lecons: 2,
    lecons_gratuites: 2,
    exercices: 1,
    ...autres,
  };
}

/** 12 cours : 2 pages de 9. Deux cours ont du contenu Premium. */
const CATALOGUE: CoursPublic[] = [
  cours(1, { matiere: 'Mathématiques', niveau: '6e', lecons: 4, lecons_gratuites: 4 }),
  cours(2, { matiere: 'Français', niveau: '6e', lecons: 5, lecons_gratuites: 2 }),
  cours(3, {
    matiere: 'Physique-Chimie',
    niveau: 'Terminale',
    serie: 'S2',
    cycle: 'secondaire',
    lecons: 6,
    lecons_gratuites: 3,
  }),
  ...Array.from({ length: 9 }, (_, i) => cours(10 + i)),
];

const titres = (page: HTMLElement) =>
  [...page.querySelectorAll('app-carte-cours h3')].map((h) => h.textContent?.trim());
const resume = (page: HTMLElement) => page.querySelector('.resume')?.textContent?.trim();

describe('CatalogueCours', () => {
  const utilisateur = signal<Utilisateur | null>(null);

  async function afficher(adresse: string, reponse: 'erreur' | CoursPublic[] = CATALOGUE) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'cours', component: CatalogueCours }], withComponentInputBinding()),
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
    await harness.navigateByUrl(adresse, CatalogueCours);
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

  it('affiche le nombre de cours et la première page de 9 cours', async () => {
    const page = await afficher('/cours');

    expect(page.querySelector('h1')?.textContent).toContain('Tous nos cours');
    expect(page.querySelector('.bandeau')?.textContent).toContain('12 cours disponibles');
    expect(titres(page)).toHaveLength(9);
    expect(resume(page)).toBe('Cours 1 à 9 sur 12');
    expect(page.querySelector('a[aria-label="Page 2"]')?.getAttribute('href')).toBe(
      '/cours?page=2#resultats',
    );
  });

  it('affiche la deuxième page', async () => {
    const page = await afficher('/cours?page=2');

    expect(titres(page)).toHaveLength(3);
    expect(resume(page)).toBe('Cours 10 à 12 sur 12');
    expect(page.querySelector('a[aria-current="page"]')?.textContent?.trim()).toBe('2');
  });

  it('filtre par niveau', async () => {
    const page = await afficher('/cours?cycle=secondaire');

    expect(titres(page)).toEqual(['Physique-Chimie']);
    expect(page.querySelector('.filtres a[aria-current]')?.textContent?.trim()).toBe('Lycée');
  });

  it('filtre par matière', async () => {
    const page = await afficher('/cours?matiere=Fran%C3%A7ais');

    expect(titres(page)).toEqual(['Français']);
  });

  it('trouve un cours même sans les accents', async () => {
    const page = await afficher('/cours?q=mathematiques');

    expect(titres(page)).toEqual(['Mathématiques']);
    expect((page.querySelector('#recherche-cours') as HTMLInputElement).value).toBe(
      'mathematiques',
    );
  });

  it('montre seulement les cours avec du contenu Premium dans l’onglet Premium', async () => {
    const page = await afficher('/cours?acces=premium');

    expect(titres(page)).toEqual(['Français', 'Physique-Chimie']);
    const compteurs = [...page.querySelectorAll('.compteur')].map((c) => c.textContent?.trim());
    expect(compteurs).toEqual(['12', '2']);
    expect(page.querySelector('app-carte-cours')?.textContent).toContain(
      '2 leçons gratuites sur 5',
    );
  });

  it('indique quand aucun cours ne correspond', async () => {
    const page = await afficher('/cours?q=astronomie');

    expect(titres(page)).toHaveLength(0);
    expect(page.textContent).toContain('Aucun cours ne correspond à votre recherche.');
    expect(
      [...page.querySelectorAll('a')].find((a) => a.textContent?.includes('Effacer les filtres')),
    ).toBeDefined();
  });

  it("mène un visiteur à l'inscription depuis une carte", async () => {
    const page = await afficher('/cours');

    expect(page.querySelector('app-carte-cours a')?.getAttribute('href')).toBe('/inscription');
  });

  it("affiche un message si le catalogue n'a pas pu être chargé", async () => {
    const page = await afficher('/cours', 'erreur');

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('pas pu être chargé');
  });
});
