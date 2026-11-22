import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Catalogue } from './catalogue';
import { Catalogue as DonneesCatalogue, Parcours, resumerParcours } from './parcours';
import { ParcoursService } from './parcours.service';

const LICENCE: Parcours = {
  niveau_id: 9,
  serie_id: null,
  filiere_id: 8,
  semestre: 1,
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

async function afficher(donnees: DonneesCatalogue): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [Catalogue],
    providers: [
      provideRouter([]),
      { provide: ParcoursService, useValue: { catalogue: () => Promise.resolve(donnees) } },
    ],
  });
  const fixture = TestBed.createComponent(Catalogue);
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
  return fixture.nativeElement;
}

describe('Catalogue', () => {
  it('résume le parcours', () => {
    expect(resumerParcours(LICENCE)).toBe('Licence 1 · Informatique (UA) · Semestre 1');
    expect(resumerParcours({ ...LICENCE, filiere: null, filiere_id: null })).toBe(
      'Licence 1 · Contenus généraux · Semestre 1',
    );
  });

  it('affiche les matières du parcours avec leurs précisions', async () => {
    const element = await afficher({
      parcours: LICENCE,
      matieres: [
        {
          id: 1,
          matiere_id: 1,
          libelle: 'Algèbre',
          credits: 6,
          serie: null,
          specifique_filiere: false,
          nombre_chapitres: 2,
          score: null,
          maitrise: null,
        },
        {
          id: 2,
          matiere_id: 2,
          libelle: 'Programmation',
          credits: null,
          serie: null,
          specifique_filiere: true,
          nombre_chapitres: 0,
          score: null,
          maitrise: null,
        },
      ],
      recommandations: [],
    });

    const matieres = [...element.querySelectorAll('.matiere')].map((m) => m.textContent);
    expect(matieres[0]).toContain('Algèbre');
    expect(matieres[0]).toContain('Contenu général · 6 crédits');
    expect(matieres[1]).toContain('Propre à votre filière');
    expect(element.querySelector('a[href="/mon-parcours"]')).not.toBeNull();
  });

  it('prévient quand aucune matière n’est encore disponible', async () => {
    const element = await afficher({ parcours: LICENCE, matieres: [], recommandations: [] });

    expect(element.textContent).toContain("Aucune matière n'est encore disponible");
  });
});
