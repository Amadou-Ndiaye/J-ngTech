import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminApiService } from './admin-api.service';
import { PageRessource } from './page-ressource';
import { ConfigRessource, ElementAdmin, texte } from './ressource';

const CONFIG: ConfigRessource = {
  titre: 'Matières',
  singulier: 'matière',
  endpoint: 'matieres',
  nomElement: (m) => texte(m, 'libelle'),
  colonnes: [{ libelle: 'Intitulé', valeur: (m) => texte(m, 'libelle') }],
  champs: [{ cle: 'libelle', libelle: 'Intitulé', type: 'texte', obligatoire: true }],
};

/** Laisse les promesses en attente se terminer, puis met l'affichage à jour. */
async function stabiliser(fixture: ComponentFixture<PageRessource>): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

describe('PageRessource', () => {
  let fixture: ComponentFixture<PageRessource>;
  let element: HTMLElement;
  let matieres: ElementAdmin[];

  const api = {
    lister: vi.fn<(endpoint: string) => Promise<ElementAdmin[]>>(),
    creer: vi.fn<(endpoint: string, donnees: Record<string, unknown>) => Promise<void>>(),
    modifier:
      vi.fn<(endpoint: string, id: number, donnees: Record<string, unknown>) => Promise<void>>(),
    supprimer: vi.fn<(endpoint: string, id: number) => Promise<void>>(),
  };

  beforeEach(async () => {
    matieres = [{ id: 1, libelle: 'Mathématiques' }];
    api.lister.mockReset().mockImplementation(async () => matieres);
    api.creer.mockReset().mockImplementation(async (_e, donnees) => {
      matieres = [...matieres, { id: 2, ...donnees }];
    });
    api.modifier.mockReset().mockResolvedValue();
    api.supprimer.mockReset().mockResolvedValue();

    TestBed.configureTestingModule({
      imports: [PageRessource],
      providers: [{ provide: AdminApiService, useValue: api }],
    });
    fixture = TestBed.createComponent(PageRessource);
    fixture.componentRef.setInput('config', CONFIG);
    element = fixture.nativeElement;
    await stabiliser(fixture);
  });

  function saisir(valeur: string): void {
    const champ = element.querySelector<HTMLInputElement>('#champ-libelle')!;
    champ.value = valeur;
    champ.dispatchEvent(new Event('input'));
  }

  async function envoyer(): Promise<void> {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await stabiliser(fixture);
  }

  it('affiche les éléments existants', () => {
    expect(api.lister).toHaveBeenCalledWith('matieres');
    expect(element.querySelector('tbody')?.textContent).toContain('Mathématiques');
  });

  it("n'envoie rien si un champ obligatoire est vide", async () => {
    await envoyer();

    expect(api.creer).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Ce champ est obligatoire.');
  });

  it('ajoute un élément puis rafraîchit la liste', async () => {
    saisir('SVT');
    await envoyer();

    expect(api.creer).toHaveBeenCalledWith('matieres', { libelle: 'SVT' });
    expect(element.querySelector('tbody')?.textContent).toContain('SVT');
    expect(element.textContent).toContain('Ajout enregistré.');
  });

  it("modifie l'élément choisi", async () => {
    element
      .querySelector<HTMLButtonElement>('button[aria-label="Modifier Mathématiques"]')!
      .click();
    await stabiliser(fixture);

    expect(element.querySelector<HTMLInputElement>('#champ-libelle')!.value).toBe('Mathématiques');
    saisir('Maths');
    await envoyer();

    expect(api.modifier).toHaveBeenCalledWith('matieres', 1, { libelle: 'Maths' });
  });

  it("affiche l'erreur de validation renvoyée par l'API", async () => {
    api.creer.mockRejectedValue(
      new HttpErrorResponse({
        status: 422,
        error: { errors: { libelle: ['Cette valeur de intitulé est déjà utilisée.'] } },
      }),
    );
    saisir('Mathématiques');
    await envoyer();

    expect(element.textContent).toContain('Cette valeur de intitulé est déjà utilisée.');
  });

  it('explique pourquoi une suppression est refusée', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.supprimer.mockRejectedValue(
      new HttpErrorResponse({
        status: 409,
        error: { message: 'Suppression impossible : cet élément est encore utilisé ailleurs.' },
      }),
    );

    element
      .querySelector<HTMLButtonElement>('button[aria-label="Supprimer Mathématiques"]')!
      .click();
    await stabiliser(fixture);

    expect(api.supprimer).toHaveBeenCalledWith('matieres', 1);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'cet élément est encore utilisé ailleurs',
    );
  });

  it("ne supprime rien si l'administrateur annule", async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    element
      .querySelector<HTMLButtonElement>('button[aria-label="Supprimer Mathématiques"]')!
      .click();
    await stabiliser(fixture);

    expect(api.supprimer).not.toHaveBeenCalled();
  });
});
