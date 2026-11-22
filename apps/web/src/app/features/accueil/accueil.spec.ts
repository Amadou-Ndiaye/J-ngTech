import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { Accueil } from './accueil';

const CHIFFRES = { niveaux: 12, matieres: 1, lecons: 9, exercices: 7 };

/** Texte de chaque tuile de chiffres, ex. « Niveaux 12 ». */
function tuiles(page: HTMLElement): string[] {
  return [...page.querySelectorAll('.chiffres div')].map((d) =>
    (d.textContent ?? '').replace(/\s+/g, ' ').trim(),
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
    role: 'apprenant',
    est_mineur: false,
    a_un_parcours: aUnParcours,
    premium_jusqu_au: null,
  };
}

describe('Accueil', () => {
  const utilisateur = signal<Utilisateur | null>(null);

  /** Affiche la page ; l'API des chiffres répond `chiffres`, ou échoue avec 'erreur'. */
  async function afficher(chiffres: object | 'erreur' = CHIFFRES): Promise<HTMLElement> {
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
    const requete = TestBed.inject(HttpTestingController).expectOne('/api/chiffres');
    if (chiffres === 'erreur') {
      requete.flush(null, { status: 500, statusText: 'Erreur' });
    } else {
      requete.flush({ data: chiffres });
    }
    await fixture.whenStable();
    return fixture.nativeElement;
  }

  it("invite un visiteur à s'inscrire ou à se connecter", async () => {
    utilisateur.set(null);
    const page = await afficher();

    expect(page.querySelector('h1')?.textContent).toContain('Apprends simplement');
    expect(lien(page, 'Commencer gratuitement')?.getAttribute('href')).toBe('/inscription');
    expect(lien(page, "J'ai déjà un compte")?.getAttribute('href')).toBe('/connexion');
  });

  it("mène un visiteur à l'inscription depuis les niveaux et les offres", async () => {
    utilisateur.set(null);
    const page = await afficher();

    for (const texte of ['Explorer', 'Commencer', 'Découvrir Premium']) {
      expect(lien(page, texte)?.getAttribute('href')).toBe('/inscription');
    }
  });

  it('propose des ancres pour les sections du menu', async () => {
    utilisateur.set(null);
    const page = await afficher();

    for (const id of ['niveaux', 'fonctionnement', 'offres']) {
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

  it('affiche les liens vers les documents légaux', async () => {
    utilisateur.set(null);
    const page = await afficher();

    expect(lien(page, "Conditions d'utilisation")?.getAttribute('href')).toBe(
      '/conditions-utilisation',
    );
    expect(lien(page, 'confidentialité')?.getAttribute('href')).toBe('/confidentialite');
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
