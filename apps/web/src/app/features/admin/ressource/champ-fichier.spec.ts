import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminApiService, enFormulaire } from './admin-api.service';
import { PageRessource } from './page-ressource';
import { ConfigRessource, ElementAdmin, texte } from './ressource';

const CONFIG: ConfigRessource = {
  titre: 'Documents PDF',
  singulier: 'document',
  endpoint: 'documents',
  nomElement: (d) => texte(d, 'titre'),
  colonnes: [{ libelle: 'Document', valeur: (d) => texte(d, 'titre') }],
  champs: [
    { cle: 'titre', libelle: 'Titre', type: 'texte', obligatoire: true },
    { cle: 'fichier', libelle: 'Fichier PDF', type: 'fichier', obligatoire: true },
  ],
};

async function stabiliser(fixture: ComponentFixture<PageRessource>): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

describe('PageRessource : champ fichier', () => {
  let fixture: ComponentFixture<PageRessource>;
  let element: HTMLElement;

  const api = {
    lister: vi.fn<(endpoint: string) => Promise<ElementAdmin[]>>(),
    creer: vi.fn<(endpoint: string, donnees: Record<string, unknown>) => Promise<void>>(),
    modifier:
      vi.fn<(endpoint: string, id: number, donnees: Record<string, unknown>) => Promise<void>>(),
    supprimer: vi.fn<(endpoint: string, id: number) => Promise<void>>(),
  };

  beforeEach(async () => {
    api.lister.mockReset().mockResolvedValue([{ id: 1, titre: 'Fiche' }]);
    api.creer.mockReset().mockResolvedValue();
    api.modifier.mockReset().mockResolvedValue();

    TestBed.configureTestingModule({
      imports: [PageRessource],
      providers: [{ provide: AdminApiService, useValue: api }],
    });
    fixture = TestBed.createComponent(PageRessource);
    fixture.componentRef.setInput('config', CONFIG);
    element = fixture.nativeElement;
    await stabiliser(fixture);
  });

  function saisirTitre(valeur: string): void {
    const champ = element.querySelector<HTMLInputElement>('#champ-titre')!;
    champ.value = valeur;
    champ.dispatchEvent(new Event('input'));
  }

  function choisirFichier(fichier: File): void {
    const champ = element.querySelector<HTMLInputElement>('#champ-fichier')!;
    Object.defineProperty(champ, 'files', { value: [fichier], configurable: true });
    champ.dispatchEvent(new Event('change'));
  }

  async function envoyer(): Promise<void> {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await stabiliser(fixture);
  }

  it("exige un fichier à l'ajout", async () => {
    saisirTitre('Corrigé');
    await envoyer();

    expect(api.creer).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Choisissez un fichier.');
  });

  it('envoie le fichier choisi', async () => {
    const pdf = new File(['%PDF'], 'corrige.pdf', { type: 'application/pdf' });
    saisirTitre('Corrigé');
    choisirFichier(pdf);
    await envoyer();

    expect(api.creer).toHaveBeenCalledWith('documents', { titre: 'Corrigé', fichier: pdf });
  });

  it('à la modification, un fichier vide garde le fichier actuel', async () => {
    element.querySelector<HTMLButtonElement>('button[aria-label="Modifier Fiche"]')!.click();
    await stabiliser(fixture);
    saisirTitre('Fiche corrigée');
    await envoyer();

    expect(api.modifier).toHaveBeenCalledWith('documents', 1, {
      titre: 'Fiche corrigée',
      fichier: null,
    });
  });
});

describe('enFormulaire', () => {
  it('met les valeurs en multipart sans les valeurs vides', () => {
    const pdf = new File(['%PDF'], 'a.pdf');
    const formulaire = enFormulaire({
      titre: 'A',
      ordre: 2,
      actif: true,
      vide: null,
      fichier: pdf,
    });

    expect(formulaire.get('titre')).toBe('A');
    expect(formulaire.get('ordre')).toBe('2');
    expect(formulaire.get('actif')).toBe('1');
    expect(formulaire.has('vide')).toBe(false);
    expect(formulaire.get('fichier')).toBeInstanceOf(File);
  });
});
