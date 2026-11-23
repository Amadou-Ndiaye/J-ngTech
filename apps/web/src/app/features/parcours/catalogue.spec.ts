import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Catalogue } from './catalogue';
import {
  Catalogue as DonneesCatalogue,
  MatiereCatalogue,
  Parcours,
  UniteEnseignement,
  resumerParcours,
} from './parcours';
import { ParcoursService } from './parcours.service';

const LICENCE: Parcours = {
  niveau_id: 9,
  serie_id: null,
  filiere_id: 8,
  semestre: 1,
  annee_scolaire: null,
  niveau: {
    id: 9,
    cycle_id: 3,
    code: 'l1',
    libelle: 'Licence 1',
    ordre: 1,
    semestres: [1, 2],
    cycle: { id: 3, code: 'superieur', libelle: 'Enseignement supérieur' },
  },
  serie: null,
  filiere: {
    id: 8,
    etablissement_id: 5,
    libelle: 'Informatique',
    etablissement: { id: 5, nom: 'Université A', sigle: 'UA' },
  },
};

function matiere(autres: Partial<MatiereCatalogue>): MatiereCatalogue {
  return {
    id: 1,
    matiere_id: 1,
    libelle: 'Algèbre',
    credits: null,
    ue: null,
    serie: null,
    specifique_filiere: false,
    nombre_chapitres: 2,
    nombre_lecons: 4,
    lecons_terminees: 0,
    lecons_premium: 0,
    nombre_videos: 0,
    nombre_documents: 0,
    score: null,
    maitrise: null,
    suite: null,
    derniere_consultation: null,
    nouveau: false,
    ...autres,
  };
}

function donnees(autres: Partial<DonneesCatalogue> = {}): DonneesCatalogue {
  return {
    parcours: LICENCE,
    prochaine_lecon: null,
    matieres: [],
    recommandations: [],
    ...autres,
  };
}

/** UE de 12 crédits. */
function ue(id: number, code: string, libelle: string, ordre: number): UniteEnseignement {
  return { id, code, libelle, credits: 12, ordre };
}

async function afficher(
  contenu: DonneesCatalogue,
  premiumJusquAu: string | null = null,
): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [Catalogue],
    providers: [
      provideRouter([]),
      { provide: ParcoursService, useValue: { catalogue: () => Promise.resolve(contenu) } },
      {
        provide: AuthService,
        useValue: {
          utilisateur: signal({ prenom: 'Awa' }),
          premiumJusquAu: signal(premiumJusquAu),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(Catalogue);
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
  return fixture.nativeElement;
}

describe('Catalogue (Mes cours)', () => {
  it('résume le parcours', () => {
    expect(resumerParcours(LICENCE)).toBe('Licence 1 · Informatique (UA) · Semestre 1');
    expect(resumerParcours({ ...LICENCE, filiere: null, filiere_id: null })).toBe(
      'Licence 1 · Contenus généraux · Semestre 1',
    );
  });

  it("accueille l'apprenant par son prénom", async () => {
    const element = await afficher(donnees());

    expect(element.querySelector('h1')?.textContent).toContain('Bonjour Awa');
  });

  it('affiche les matières du parcours avec leurs précisions', async () => {
    const element = await afficher(
      donnees({
        matieres: [
          matiere({ credits: 6 }),
          matiere({
            id: 2,
            libelle: 'Programmation',
            specifique_filiere: true,
            nombre_chapitres: 0,
            nombre_lecons: 0,
          }),
        ],
      }),
    );

    const matieres = [...element.querySelectorAll('app-carte-mon-cours')].map((m) => m.textContent);
    expect(matieres[0]).toContain('Algèbre');
    expect(matieres[0]).toContain('Contenu général · 6 crédits');
    expect(matieres[1]).toContain('Propre à votre filière');
    expect(matieres[1]).toContain('Contenus en préparation');
    expect(element.querySelector('a[href="/mon-parcours"]')).not.toBeNull();
  });

  it("montre l'avancement et les leçons Premium de chaque matière", async () => {
    const element = await afficher(
      donnees({ matieres: [matiere({ lecons_terminees: 1, lecons_premium: 2 })] }),
    );

    const barre = element.querySelector('progress')!;
    expect(barre.value).toBe(1);
    expect(barre.max).toBe(4);
    expect(barre.getAttribute('aria-label')).toBe('Avancement en Algèbre');
    expect(element.textContent).toContain('1 / 4 terminée(s)');
    expect(element.textContent).toContain('🔒 2 leçons Premium');
  });

  it('propose de reprendre la dernière leçon, sans la répéter dans les recommandations', async () => {
    const element = await afficher(
      donnees({
        prochaine_lecon: {
          type: 'reprendre',
          lecon_id: 7,
          titre: 'Les matrices',
          matiere: 'Algèbre',
          chapitre: 'Matrices',
        },
        recommandations: [
          {
            type: 'reprendre_lecon',
            titre: 'Reprendre la leçon « Les matrices »',
            raison: 'Commencée',
            lien: { page: 'lecon', id: 7 },
          },
        ],
      }),
    );

    expect(element.textContent).toContain('Reprendre où vous en étiez');
    expect(element.querySelector('a[href="/lecons/7"]')?.textContent).toContain(
      'Reprendre la leçon',
    );
    expect(element.textContent).not.toContain('Recommandé pour vous');
  });

  it('invite un nouvel apprenant à commencer', async () => {
    const element = await afficher(
      donnees({
        prochaine_lecon: {
          type: 'commencer',
          lecon_id: 3,
          titre: 'Systèmes linéaires',
          matiere: 'Algèbre',
          chapitre: 'Systèmes',
        },
      }),
    );

    expect(element.textContent).toContain('Pour bien commencer');
    expect(element.querySelector('a[href="/lecons/3"]')?.textContent).toContain(
      'Commencer cette leçon',
    );
  });

  it('prévient quand aucune matière n’est encore disponible', async () => {
    const element = await afficher(donnees());

    expect(element.textContent).toContain("Aucun cours n'est encore disponible");
  });

  it("affiche l'initiale et le statut gratuit ou Premium", async () => {
    let element = await afficher(donnees());
    expect(element.querySelector('.avatar')?.textContent?.trim()).toBe('A');
    expect(element.querySelector('.statut')?.textContent).toContain('Compte gratuit');

    TestBed.resetTestingModule();
    element = await afficher(donnees(), '2026-12-31');
    expect(element.querySelector('.statut')?.textContent).toContain("Premium jusqu'au 31/12/2026");
  });

  it('chaque carte montre vidéos, PDF et le bon bouton', async () => {
    const element = await afficher(
      donnees({
        matieres: [
          matiere({
            nombre_videos: 2,
            nombre_documents: 3,
            suite: { type: 'commencer', lecon_id: 4, titre: 'Intro' },
          }),
          matiere({
            id: 2,
            libelle: 'Analyse',
            suite: { type: 'reprendre', lecon_id: 9, titre: 'Limites' },
          }),
        ],
      }),
    );

    const cartes = element.querySelectorAll('app-carte-mon-cours');
    expect(cartes[0].textContent).toContain('2 vidéos');
    expect(cartes[0].textContent).toContain('3 PDF');
    expect(cartes[0].querySelector('a[href="/lecons/4"]')?.textContent).toContain('Commencer');
    expect(cartes[1].querySelector('a[href="/lecons/9"]')?.textContent).toContain(
      'Continuer le cours',
    );
  });

  it('liste les cours récents puis les nouveaux cours', async () => {
    const element = await afficher(
      donnees({
        matieres: [
          matiere({ libelle: 'Algèbre', derniere_consultation: '2026-11-20T10:00:00+00:00' }),
          matiere({
            id: 2,
            libelle: 'Analyse',
            derniere_consultation: '2026-11-21T10:00:00+00:00',
          }),
          matiere({ id: 3, libelle: 'Physique', nouveau: true }),
        ],
      }),
    );

    const recents = [...element.querySelectorAll('app-carte-progression h3')].map((h) =>
      h.textContent?.trim(),
    );
    expect(recents).toEqual(['Analyse', 'Algèbre']);
    expect(element.querySelector('#titre-nouveaux')).not.toBeNull();
    expect(element.querySelector('.nouveautes')?.textContent).toContain('Physique');
  });

  it('supérieur : regroupe les modules par unité d’enseignement', async () => {
    const element = await afficher(
      donnees({
        matieres: [
          matiere({ id: 1, libelle: 'Algèbre', ue: ue(2, 'UE2', 'Maths', 2) }),
          matiere({ id: 2, libelle: 'Anglais' }),
          matiere({ id: 3, libelle: 'Algorithmique', ue: ue(1, 'UE1', 'Informatique', 1) }),
        ],
      }),
    );

    const blocs = [...element.querySelectorAll('.ue')].map((b) => ({
      titre: b.querySelector('h3')?.textContent?.replace(/\s+/g, ' ').trim(),
      cours: [...b.querySelectorAll('app-carte-mon-cours h3')].map((h) => h.textContent?.trim()),
    }));
    expect(blocs).toEqual([
      { titre: 'UE1 – Informatique · 12 crédits', cours: ['Algorithmique'] },
      { titre: 'UE2 – Maths · 12 crédits', cours: ['Algèbre'] },
      { titre: 'Autres modules', cours: ['Anglais'] },
    ]);
  });

  it('sans UE, la grille reste simple', async () => {
    const element = await afficher(donnees({ matieres: [matiere({})] }));

    expect(element.querySelector('.ue')).toBeNull();
    expect(element.querySelectorAll('app-carte-mon-cours').length).toBe(1);
  });

  it('charge en priorité la photo de la première carte seulement', async () => {
    const element = await afficher(
      donnees({
        matieres: [
          matiere({ id: 1, libelle: 'Algèbre', ue: ue(1, 'UE1', 'Maths', 1) }),
          matiere({ id: 2, libelle: 'Analyse', ue: ue(1, 'UE1', 'Maths', 1) }),
          matiere({ id: 3, libelle: 'Anglais' }),
        ],
      }),
    );

    const photos = [...element.querySelectorAll('app-carte-mon-cours img')];
    expect(photos.map((i) => i.getAttribute('fetchpriority'))).toEqual(['high', 'auto', 'auto']);
    expect(photos.map((i) => i.getAttribute('loading'))).toEqual(['eager', 'lazy', 'lazy']);
  });
});
