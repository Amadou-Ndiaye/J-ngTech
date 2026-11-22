import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { DonneesInscription } from '../../../core/auth/utilisateur';
import { Inscription } from './inscription';

describe('Inscription', () => {
  let fixture: ComponentFixture<Inscription>;
  let element: HTMLElement;
  const inscrire = vi.fn<(donnees: DonneesInscription) => Promise<void>>().mockResolvedValue();

  beforeEach(async () => {
    inscrire.mockClear();
    TestBed.configureTestingModule({
      imports: [Inscription],
      providers: [provideRouter([]), { provide: AuthService, useValue: { inscrire } }],
    });
    fixture = TestBed.createComponent(Inscription);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  function saisir(id: string, valeur: string): void {
    const champ = element.querySelector<HTMLInputElement>(`#${id}`)!;
    champ.value = valeur;
    champ.dispatchEvent(new Event('input'));
  }

  function cocher(selecteur: string): void {
    element.querySelector<HTMLInputElement>(selecteur)!.click();
  }

  async function envoyer(): Promise<void> {
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  function remplirMajeur(): void {
    saisir('prenom', 'Awa');
    saisir('nom', 'Diop');
    saisir('telephone', '77 123 45 67');
    saisir('password', 'motdepasse1');
    saisir('password_confirmation', 'motdepasse1');
    cocher('input[formControlName="est_mineur"]'); // Premier choix : majeur.
    cocher('input[formControlName="cgu_acceptees"]');
  }

  it("n'envoie rien et affiche les erreurs si le formulaire est vide", async () => {
    await envoyer();

    expect(inscrire).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Saisissez votre prénom.');
    expect(element.textContent).toContain("Vous devez accepter les conditions d'utilisation.");
  });

  it('affiche les champs parent seulement pour un mineur', async () => {
    expect(element.querySelector('#telephone_parent')).toBeNull();

    // Deuxième choix : mineur.
    element.querySelectorAll<HTMLInputElement>('input[formControlName="est_mineur"]')[1].click();
    await fixture.whenStable();

    expect(element.querySelector('#telephone_parent')).not.toBeNull();
    expect(element.textContent).toContain("Je confirme qu'un parent ou tuteur est d'accord");
  });

  it('refuse un numéro non sénégalais', async () => {
    remplirMajeur();
    saisir('telephone', '33 123 45 67');
    await envoyer();

    expect(inscrire).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Saisissez un numéro mobile sénégalais valide');
  });

  it("envoie les données d'un majeur, sans champs parent", async () => {
    remplirMajeur();
    await envoyer();

    expect(inscrire).toHaveBeenCalledWith({
      prenom: 'Awa',
      nom: 'Diop',
      telephone: '77 123 45 67',
      password: 'motdepasse1',
      password_confirmation: 'motdepasse1',
      est_mineur: false,
      cgu_acceptees: true,
    });
  });

  it("permet de s'inscrire avec une adresse e-mail à la place du téléphone", async () => {
    remplirMajeur();
    element.querySelectorAll<HTMLInputElement>('input[formControlName="mode"]')[1].click();
    await fixture.whenStable();

    expect(element.querySelector('#telephone')).toBeNull();
    saisir('email', ' awa@exemple.com ');
    await envoyer();

    expect(inscrire).toHaveBeenCalledWith({
      prenom: 'Awa',
      nom: 'Diop',
      email: 'awa@exemple.com',
      password: 'motdepasse1',
      password_confirmation: 'motdepasse1',
      est_mineur: false,
      cgu_acceptees: true,
    });
  });

  it('refuse une adresse e-mail invalide', async () => {
    remplirMajeur();
    element.querySelectorAll<HTMLInputElement>('input[formControlName="mode"]')[1].click();
    await fixture.whenStable();
    saisir('email', 'awa@');
    await envoyer();

    expect(inscrire).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Saisissez une adresse e-mail valide');
  });
});
