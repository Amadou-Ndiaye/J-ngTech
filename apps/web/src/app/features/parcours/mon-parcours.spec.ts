import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { MonParcours } from './mon-parcours';
import { ChoixParcours, Parcours, ParcoursPasse, Referentiel } from './parcours';
import { ParcoursService } from './parcours.service';

const REFERENTIEL: Referentiel = {
  cycles: [
    {
      id: 1,
      code: 'moyen',
      libelle: 'Enseignement moyen',
      niveaux: [{ id: 4, cycle_id: 1, code: '3e', libelle: '3e', ordre: 4, semestres: [] }],
    },
    {
      id: 2,
      code: 'secondaire',
      libelle: 'Enseignement secondaire',
      niveaux: [
        { id: 7, cycle_id: 2, code: 'terminale', libelle: 'Terminale', ordre: 3, semestres: [] },
      ],
    },
    {
      id: 3,
      code: 'superieur',
      libelle: 'Enseignement supérieur',
      niveaux: [
        { id: 9, cycle_id: 3, code: 'l2', libelle: 'Licence 2', ordre: 2, semestres: [3, 4] },
      ],
    },
  ],
  series: [{ id: 1, code: 'X', libelle: 'Série X' }],
  etablissements: [{ id: 5, nom: 'Université A', sigle: 'UA' }],
  filieres: [{ id: 8, etablissement_id: 5, libelle: 'Informatique' }],
  annees_scolaires: ['2025-2026', '2026-2027', '2027-2028'],
  annee_courante: '2026-2027',
};

async function stabiliser(fixture: ComponentFixture<MonParcours>): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

describe('MonParcours', () => {
  let fixture: ComponentFixture<MonParcours>;
  let element: HTMLElement;
  const service = {
    referentiel: vi.fn<() => Promise<Referentiel>>(),
    monParcours: vi.fn<() => Promise<Parcours | null>>(),
    enregistrer: vi.fn<(choix: ChoixParcours) => Promise<void>>(),
    historique: vi.fn<() => Promise<ParcoursPasse[]>>(),
    retirerDeLHistorique: vi.fn<(id: number) => Promise<void>>(),
  };

  async function creer(
    parcours: Parcours | null = null,
    historique: ParcoursPasse[] = [],
    referentiel: Referentiel = REFERENTIEL,
  ): Promise<void> {
    service.historique.mockReset().mockResolvedValue(historique);
    service.retirerDeLHistorique.mockReset().mockResolvedValue();
    service.referentiel.mockReset().mockResolvedValue(referentiel);
    service.monParcours.mockReset().mockResolvedValue(parcours);
    service.enregistrer.mockReset().mockResolvedValue();

    TestBed.configureTestingModule({
      imports: [MonParcours],
      providers: [provideRouter([]), { provide: ParcoursService, useValue: service }],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(MonParcours);
    element = fixture.nativeElement;
    await stabiliser(fixture);
  }

  async function cocher(libelle: string): Promise<void> {
    const label = [...element.querySelectorAll('label.choix')].find((l) =>
      l.textContent?.includes(libelle),
    );
    const radio = label!.querySelector('input')!;
    radio.click();
    await stabiliser(fixture);
  }

  async function choisir(id: string, texte: string): Promise<void> {
    const select = element.querySelector<HTMLSelectElement>(`#${id}`)!;
    const index = [...select.options].findIndex((o) => o.textContent?.includes(texte));
    select.selectedIndex = index;
    select.dispatchEvent(new Event('change'));
    await stabiliser(fixture);
  }

  async function envoyer(): Promise<void> {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await stabiliser(fixture);
  }

  it('un collégien choisit seulement son niveau', async () => {
    await creer();
    await cocher('Enseignement moyen');
    expect(element.querySelector('#serie')).toBeNull();
    expect(element.querySelector('#etablissement')).toBeNull();

    await choisir('niveau', '3e');
    await envoyer();

    expect(service.enregistrer).toHaveBeenCalledWith({
      niveau_id: 4,
      serie_id: null,
      filiere_id: null,
      semestre: null,
      annee_scolaire: '2026-2027',
    });
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/catalogue']);
  });

  it('un lycéen doit choisir sa série', async () => {
    await creer();
    await cocher('Enseignement secondaire');
    await choisir('niveau', 'Terminale');
    await envoyer();

    expect(service.enregistrer).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Choisissez votre série.');

    await choisir('serie', 'Série X');
    await envoyer();
    expect(service.enregistrer).toHaveBeenCalledWith({
      niveau_id: 7,
      serie_id: 1,
      filiere_id: null,
      semestre: null,
      annee_scolaire: '2026-2027',
    });
  });

  it('un étudiant choisit établissement, filière et un semestre de son niveau', async () => {
    await creer();
    await cocher('Enseignement supérieur');
    await choisir('niveau', 'Licence 2');

    expect(element.textContent).toContain('Semestre 3');
    expect(element.textContent).toContain('Semestre 4');

    await choisir('etablissement', 'Université A');
    await choisir('filiere', 'Informatique');
    await cocher('Semestre 4');
    await envoyer();

    expect(service.enregistrer).toHaveBeenCalledWith({
      niveau_id: 9,
      serie_id: null,
      filiere_id: 8,
      semestre: 4,
      annee_scolaire: '2026-2027',
    });
  });

  it('un étudiant hors liste voit les contenus généraux', async () => {
    await creer();
    await cocher('Enseignement supérieur');
    await choisir('niveau', 'Licence 2');
    await choisir('etablissement', "n'est pas dans la liste");

    expect(element.querySelector('#filiere')).toBeNull();
    expect(element.textContent).toContain('contenus généraux');

    await cocher('Semestre 3');
    await envoyer();
    expect(service.enregistrer).toHaveBeenCalledWith({
      niveau_id: 9,
      serie_id: null,
      filiere_id: null,
      semestre: 3,
      annee_scolaire: '2026-2027',
    });
  });

  it('pré-remplit le parcours existant', async () => {
    await creer({
      niveau_id: 7,
      serie_id: 1,
      filiere_id: null,
      semestre: null,
      annee_scolaire: '2025-2026',
      niveau: {
        ...REFERENTIEL.cycles[1].niveaux[0],
        cycle: { id: 2, code: 'secondaire', libelle: '' },
      },
      serie: REFERENTIEL.series[0],
      filiere: null,
    });

    expect(
      element.querySelector<HTMLSelectElement>('#serie')!.selectedOptions[0].textContent,
    ).toContain('Série X');
    expect(element.textContent).toContain('Changez de parcours');
  });

  it("affiche l'erreur renvoyée par l'API", async () => {
    await creer();
    service.enregistrer.mockRejectedValue(
      new HttpErrorResponse({
        status: 422,
        error: { errors: { niveau_id: ['Le niveau sélectionné est invalide.'] } },
      }),
    );
    await cocher('Enseignement moyen');
    await choisir('niveau', '3e');
    await envoyer();

    expect(element.textContent).toContain('Le niveau sélectionné est invalide.');
  });

  it("propose l'année scolaire en cours, et l'année académique dans le supérieur", async () => {
    await creer();
    await cocher('Enseignement moyen');

    expect(element.querySelector('label[for="annee"]')?.textContent).toContain('Année scolaire');
    expect(
      element.querySelector<HTMLSelectElement>('#annee')!.selectedOptions[0].textContent,
    ).toContain('2026-2027');

    await cocher('Enseignement supérieur');
    expect(element.querySelector('label[for="annee"]')?.textContent).toContain('Année académique');
  });

  it("garde l'année d'un parcours existant", async () => {
    await creer({
      niveau_id: 4,
      serie_id: null,
      filiere_id: null,
      semestre: null,
      annee_scolaire: '2025-2026',
      niveau: { ...REFERENTIEL.cycles[0].niveaux[0], cycle: { id: 1, code: 'moyen', libelle: '' } },
      serie: null,
      filiere: null,
    });

    expect(
      element.querySelector<HTMLSelectElement>('#annee')!.selectedOptions[0].textContent,
    ).toContain('2025-2026');
  });

  it("affiche l'historique et permet d'en retirer une ligne", async () => {
    await creer(null, [
      {
        id: 3,
        resume: '3e · 2025-2026',
        annee_scolaire: '2025-2026',
        du: '2025-10-01',
        au: '2026-11-23',
      },
    ]);

    expect(element.textContent).toContain('Mon historique');
    expect(element.textContent).toContain('Du 01/10/2025 au 23/11/2026');

    element.querySelector<HTMLButtonElement>('.retirer')!.click();
    await stabiliser(fixture);

    expect(service.retirerDeLHistorique).toHaveBeenCalledWith(3);
    expect(element.textContent).not.toContain('Mon historique');
  });

  it('supérieur : établissements groupés, puis diplôme, puis niveau', async () => {
    const avecDiplomes: Referentiel = {
      ...REFERENTIEL,
      cycles: [
        REFERENTIEL.cycles[0],
        REFERENTIEL.cycles[1],
        {
          ...REFERENTIEL.cycles[2],
          niveaux: [
            {
              id: 8,
              cycle_id: 3,
              code: 'l1',
              libelle: 'Licence 1',
              diplome: 'Licence',
              ordre: 1,
              semestres: [1, 2],
            },
            {
              id: 12,
              cycle_id: 3,
              code: 'm1',
              libelle: 'Master 1',
              diplome: 'Master',
              ordre: 4,
              semestres: [7, 8],
            },
          ],
        },
      ],
      etablissements: [
        { id: 5, nom: 'Université A', sigle: 'UA', categorie: 'universite' },
        { id: 6, nom: 'École B', sigle: null, categorie: 'ecole' },
      ],
    };
    await creer(null, [], avecDiplomes);

    await cocher('Enseignement supérieur');
    const groupes = [...element.querySelectorAll('#etablissement optgroup')].map((g) =>
      g.getAttribute('label'),
    );
    expect(groupes).toEqual(['Universités', 'Écoles supérieures']);
    expect(element.querySelector('label[for="etablissement"]')?.textContent).toContain(
      'Université ou établissement',
    );

    // Le niveau n'apparaît qu'après le choix du diplôme, filtré par celui-ci.
    expect(element.querySelector('#niveau')).toBeNull();
    await cocher('Master');
    const niveaux = [...element.querySelectorAll<HTMLOptionElement>('#niveau option')].map((o) =>
      o.textContent?.trim(),
    );
    expect(niveaux).toEqual(['— Choisir —', 'Master 1']);
    expect(element.querySelector('label[for="niveau"]')?.textContent).toContain("Niveau d'études");
  });

  it('collège et lycée : le niveau s’appelle « Classe »', async () => {
    await creer();
    await cocher('Enseignement moyen');

    expect(element.querySelector('label[for="niveau"]')?.textContent).toContain('Classe');
  });
});
