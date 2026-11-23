import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { Accueil } from './accueil';

const CHIFFRES = { niveaux: 12, matieres: 1, lecons: 9, exercices: 7 };

const COURS = [
  {
    id: 4,
    matiere: 'Mathématiques',
    niveau: 'Terminale',
    serie: 'S2',
    semestre: null,
    cycle: 'secondaire',
    chapitres: 2,
    lecons: 5,
    exercices: 1,
    lecons_gratuites: 5,
  },
];

/** Texte de chaque tuile de chiffres, ex. « Niveaux 12 ». */
function tuiles(page: HTMLElement): string[] {
  return [...page.querySelectorAll('.chiffres div')].map(
    (d) =>
      `${d.querySelector('dt')?.textContent?.trim()} ${d.querySelector('dd')?.textContent?.trim()}`,
  );
}

function lien(page: HTMLElement, texte: string): HTMLAnchorElement | undefined {
  return [...page.querySelectorAll('a')].find((a) => a.textContent?.includes(texte));
}

function apprenant(aUnParcours: boolean): Utilisateur {
  return {
    id: 1,
    prenom: 'Fatou',
    nom: 'Diop',
    telephone: '770000003',
    email: null,
    role: 'apprenant',
    est_mineur: false,
    a_un_parcours: aUnParcours,
    premium_jusqu_au: null,
  };
}

describe('Accueil', () => {
  const utilisateur = signal<Utilisateur | null>(null);

  /** Affiche la page ; l'API des chiffres répond `chiffres`, ou échoue avec 'erreur'. */
  async function afficher(
    chiffres: object | 'erreur' = CHIFFRES,
    temoignages: object[] = [],
    cours: object = { populaires: COURS, selon_les_apprenants: false, gratuits: [] },
  ): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      imports: [Accueil],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            utilisateur,
            aUnParcours: computed(() => utilisateur()?.a_un_parcours === true),
            estAdmin: computed(() => utilisateur()?.role === 'admin'),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(Accueil);
    TestBed.tick();
    const http = TestBed.inject(HttpTestingController);
    const requete = http.expectOne('/api/chiffres');
    if (chiffres === 'erreur') {
      requete.flush(null, { status: 500, statusText: 'Erreur' });
    } else {
      requete.flush({ data: chiffres });
    }
    // La section des cours (composant enfant) lance sa propre requête.
    TestBed.tick();
    http.expectOne('/api/cours').flush({ data: cours });
    http.expectOne('/api/temoignages').flush({ data: temoignages });
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it("n'affiche aucun témoignage tant qu'aucun vrai n'est publié", async () => {
    const page = await afficher();

    expect(page.querySelector('#titre-temoignages')).toBeNull();
    expect(page.textContent).not.toContain('Exemple à remplacer');
  });

  it('affiche les témoignages publiés', async () => {
    const page = await afficher(CHIFFRES, [
      { id: 1, prenom: 'Awa', classe: 'Licence 1', texte: 'Je révise à mon rythme.' },
    ]);

    const section = page.querySelector('#titre-temoignages')!.closest('section')!;
    expect(section.textContent).toContain('« Je révise à mon rythme. »');
    expect(section.textContent).toContain('Awa');
    expect(section.textContent).toContain('Licence 1');
  });

  it("invite un visiteur à s'inscrire ou à se connecter", async () => {
    utilisateur.set(null);
    const page = await afficher();

    expect(page.querySelector('h1')?.textContent).toContain('Apprenez à votre rythme.');
    expect(page.querySelector('h1')?.textContent).toContain('Réussissez à votre manière.');
    expect(page.textContent).toContain("de la 6e à l'université");
    expect(lien(page, 'Commencer gratuitement')?.getAttribute('href')).toBe('/inscription');
    expect(lien(page, 'Découvrir les cours')?.getAttribute('href')).toBe('/cours');
  });

  it('présente les trois parcours avec un lien vers les cours', async () => {
    utilisateur.set(null);
    const page = await afficher();
    const titres = [...page.querySelectorAll('#niveaux h3')].map((h) => h.textContent?.trim());

    expect(titres).toEqual([
      'Enseignement moyen',
      'Enseignement secondaire',
      'Enseignement supérieur',
    ]);
    const liens = [...page.querySelectorAll('#niveaux a')].map((a) => a.getAttribute('href'));
    expect(liens).toEqual(['/college', '/lycee', '/universite']);
  });

  it("mène un visiteur à l'inscription, et aux offres pour le Premium", async () => {
    utilisateur.set(null);
    const page = await afficher();

    expect(lien(page, 'Commencer')?.getAttribute('href')).toBe('/inscription');
    expect(lien(page, 'Découvrir Premium')?.getAttribute('href')).toBe('/premium');
  });

  it('propose des ancres pour les sections du menu', async () => {
    utilisateur.set(null);
    const page = await afficher();

    for (const id of ['niveaux', 'cours', 'pourquoi', 'fonctionnement', 'offres']) {
      expect(page.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  it('présente les trois publics et les offres', async () => {
    utilisateur.set(null);
    const texte = (await afficher()).textContent ?? '';

    for (const mot of ['Collège', 'Lycée', 'Université', 'Gratuit', 'Premium']) {
      expect(texte).toContain(mot);
    }
  });

  it("affiche les vrais chiffres renvoyés par l'API", async () => {
    utilisateur.set(null);
    const page = await afficher();

    expect(tuiles(page)).toEqual(['Niveaux 12', 'Matière 1', 'Leçons 9', 'Exercices 7']);
  });

  it("cache les chiffres si l'API ne répond pas", async () => {
    utilisateur.set(null);
    const page = await afficher('erreur');

    expect(page.querySelector('.chiffres')).toBeNull();
    expect(page.querySelector('h1')).not.toBeNull();
  });

  it('affiche les vrais cours en cartes avec image', async () => {
    utilisateur.set(null);
    const page = await afficher();
    const carte = page.querySelector('app-carte-cours');

    expect(carte?.querySelector('h3')?.textContent).toContain('Mathématiques');
    expect(carte?.querySelector('.etiquette')?.textContent).toContain('Terminale S2');
    expect(carte?.querySelector('img')?.getAttribute('src')).toContain('lycee');
    expect(carte?.textContent).toContain('2 chapitres');
    expect(carte?.textContent).toContain('5 leçons');
    expect(carte?.textContent).toContain('1 exercice');
    expect(carte?.querySelector('a')?.getAttribute('href')).toBe('/cours/4');
  });

  it('parle de « Cours populaires » seulement selon les vrais apprenants', async () => {
    utilisateur.set(null);
    let page = await afficher();
    expect(page.querySelector('#titre-cours')?.textContent).toContain(
      'Des cours pour votre classe',
    );

    TestBed.resetTestingModule();
    page = await afficher(CHIFFRES, [], {
      populaires: COURS,
      selon_les_apprenants: true,
      gratuits: [],
    });
    expect(page.querySelector('#titre-cours')?.textContent).toContain('Cours populaires');
  });

  it('liste les cours gratuits en cartes compactes, et cache la section sans cours', async () => {
    utilisateur.set(null);
    let page = await afficher();
    expect(page.querySelector('#titre-gratuits')).toBeNull();

    TestBed.resetTestingModule();
    page = await afficher(CHIFFRES, [], {
      populaires: [],
      selon_les_apprenants: false,
      gratuits: COURS,
    });
    const section = page.querySelector('#titre-gratuits')!.closest('section')!;
    const carte = section.querySelector('app-carte-cours');
    expect(carte?.classList).toContain('compacte');
    expect(carte?.querySelector('.acces')?.textContent).toContain('Gratuit');
    expect(page.querySelector('#titre-cours')).toBeNull();
  });

  it('présente les offres Gratuit et Premium en cartes d’abonnement', async () => {
    utilisateur.set(null);
    const page = await afficher();
    const offres = [...page.querySelectorAll('#offres app-carte-abonnement')];

    expect(offres.map((o) => o.querySelector('h3')?.textContent?.trim())).toEqual([
      'Gratuit',
      'Premium',
    ]);
    expect(offres[1].classList).toContain('mise-en-avant');
    expect(offres[1].querySelector('a')?.getAttribute('href')).toBe('/premium');
  });

  it('présente les trois cycles en cartes', async () => {
    const page = await afficher();
    const cycles = [...page.querySelectorAll('app-carte-cycle')];

    expect(cycles.length).toBe(3);
    expect(cycles[0].querySelector('a')?.getAttribute('href')).toBe('/college');
  });

  it('propose de nous écrire sur WhatsApp', async () => {
    utilisateur.set(null);
    const page = await afficher();

    expect(lien(page, 'Écrire sur WhatsApp')?.getAttribute('href')).toBe(
      'https://wa.me/221775887104',
    );
    expect(page.textContent).not.toContain('77 588 71 04');
  });

  it('envoie un apprenant connecté vers ses matières', async () => {
    utilisateur.set(apprenant(true));
    const page = await afficher();

    expect(page.querySelector('h1')?.textContent).toContain('Fatou');
    expect(lien(page, 'Découvrir Premium')?.getAttribute('href')).toBe('/premium');
    expect(lien(page, 'Voir mes matières')?.getAttribute('href')).toBe('/catalogue');
    expect(lien(page, 'Commencer gratuitement')).toBeUndefined();
    expect(lien(page, "J'ai déjà un compte")).toBeUndefined();
  });

  it("envoie l'administrateur vers son tableau de bord", async () => {
    utilisateur.set({ ...apprenant(false), role: 'admin' });
    const page = await afficher();

    expect(lien(page, 'Mon tableau de bord')?.getAttribute('href')).toBe('/admin');
  });

  it("propose de choisir un parcours s'il n'en a pas encore", async () => {
    utilisateur.set(apprenant(false));
    const page = await afficher();

    expect(lien(page, 'Choisir mon parcours')?.getAttribute('href')).toBe('/mon-parcours');
  });
});
