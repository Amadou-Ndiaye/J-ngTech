import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { FicheCours } from './fiche-cours';

const FICHE = {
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
  lecons_gratuites_par_chapitre: 2,
  competences: [{ code: 'C1', libelle: 'Résoudre des problèmes' }],
  plan: [
    {
      titre: 'Équations',
      objectifs: ['Résoudre une équation du premier degré'],
      lecons: [
        { titre: "Qu'est-ce qu'une équation ?", gratuit: true },
        { titre: 'Résoudre ax + b = 0', gratuit: true },
        { titre: 'Mettre en équation', gratuit: false },
      ],
      exercices: [{ titre: 'Quiz : équations', gratuit: true }],
    },
    {
      titre: 'Théorème de Thalès',
      objectifs: [],
      lecons: [{ titre: 'Énoncé', gratuit: true }],
      exercices: [{ titre: 'Quiz : Thalès', gratuit: false }],
    },
  ],
};

describe('FicheCours', () => {
  const utilisateur = signal<Utilisateur | null>(null);

  async function afficher(reponse: 'introuvable' | 'erreur' | typeof FICHE = FICHE) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'cours/:id', component: FicheCours }], withComponentInputBinding()),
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
    await harness.navigateByUrl('/cours/2', FicheCours);
    TestBed.tick();
    const requete = TestBed.inject(HttpTestingController).expectOne('/api/cours/2');
    if (reponse === 'introuvable') {
      requete.flush(null, { status: 404, statusText: 'Introuvable' });
    } else if (reponse === 'erreur') {
      requete.flush(null, { status: 500, statusText: 'Erreur' });
    } else {
      requete.flush({ data: reponse });
    }
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  beforeEach(() => utilisateur.set(null));

  it('présente le cours et sa part gratuite', async () => {
    const page = await afficher();

    expect(page.querySelector('h1')?.textContent).toContain('Mathématiques');
    expect(page.querySelector('.bandeau')?.textContent).toContain(
      '2 chapitres · 4 leçons · 3 exercices',
    );
    expect(page.querySelector('.acces')?.textContent).toContain('3 leçons gratuites sur 4');
    expect(TestBed.inject(Title).getTitle()).toBe('Mathématiques 3e – JàngTech');
  });

  it('affiche le programme en chapitres numérotés, le premier ouvert', async () => {
    const page = await afficher();
    const chapitres = [...page.querySelectorAll('details.chapitre')] as HTMLDetailsElement[];

    expect(chapitres).toHaveLength(2);
    expect(chapitres[0].querySelector('.chapitre__numero')?.textContent?.trim()).toBe('01');
    expect(chapitres[0].open).toBe(true);
    expect(chapitres[1].open).toBe(false);
    expect(chapitres[0].querySelectorAll('.elements li')).toHaveLength(4);
  });

  it('montre les compétences visées et les objectifs des chapitres qui en ont', async () => {
    const page = await afficher();
    const chapitres = page.querySelectorAll('details.chapitre');

    expect(page.querySelector('app-competences')?.textContent).toContain('Résoudre des problèmes');
    expect(chapitres[0].querySelector('.objectifs')?.textContent).toContain(
      'Résoudre une équation du premier degré',
    );
    expect(chapitres[1].querySelector('.objectifs')).toBeNull();
  });

  it('n’affiche pas de compétences quand il n’y en a pas', async () => {
    const page = await afficher({ ...FICHE, competences: [] });

    expect(page.querySelector('app-competences')).toBeNull();
    expect(page.textContent).not.toContain('Compétences visées');
  });

  it('marque chaque leçon Gratuit ou Premium', async () => {
    const page = await afficher();
    const badges = [...page.querySelectorAll('details.chapitre')[0].querySelectorAll('.badge')].map(
      (b) => b.textContent?.trim(),
    );

    expect(badges).toEqual(['Gratuit', 'Gratuit', 'Premium', 'Gratuit']);
  });

  it('propose des questions fréquentes sans prix inventé', async () => {
    const page = await afficher();
    const faq = page.querySelector('#questions')?.textContent ?? '';

    expect(faq).toContain('Faut-il payer pour commencer');
    expect(faq).toContain('les 2 premières leçons de chaque chapitre');
    expect(faq).not.toMatch(/F\s?CFA/);
  });

  it("invite un visiteur à s'inscrire et ramène au catalogue et au parcours", async () => {
    const page = await afficher();
    const liens = [...page.querySelectorAll('a')];

    expect(
      liens.find((a) => a.textContent?.includes('Commencer gratuitement'))?.getAttribute('href'),
    ).toBe('/inscription');
    const ariane = [...page.querySelectorAll('.ariane a')].map((a) => a.getAttribute('href'));
    expect(ariane).toEqual(['/cours', '/college']);
    expect(
      liens.find((a) => a.textContent?.includes('Voir le programme'))?.getAttribute('href'),
    ).toBe('/cours/2#programme');
  });

  it('indique quand le cours est introuvable', async () => {
    const page = await afficher('introuvable');

    expect(page.querySelector('h1')?.textContent).toContain('Ce cours est introuvable');
  });

  it("affiche un message si le cours n'a pas pu être chargé", async () => {
    const page = await afficher('erreur');

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('pas pu être chargé');
  });
});
