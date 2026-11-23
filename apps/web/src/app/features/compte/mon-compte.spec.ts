import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { MonCompte } from './mon-compte';

const AWA: Utilisateur = {
  id: 1,
  prenom: 'Awa',
  nom: 'Diop',
  telephone: '+221770000002',
  email: null,
  role: 'apprenant',
  est_mineur: true,
  telephone_parent: '+221761112233',
  a_un_parcours: true,
  premium_jusqu_au: null,
};

function bouton(element: HTMLElement, texte: string): HTMLButtonElement {
  return [...element.querySelectorAll('button')].find((b) => b.textContent?.includes(texte))!;
}

function saisir(element: HTMLElement, id: string, valeur: string): void {
  const champ = element.querySelector<HTMLInputElement>(`#${id}`)!;
  champ.value = valeur;
  champ.dispatchEvent(new Event('input'));
}

describe('MonCompte', () => {
  const utilisateur = signal<Utilisateur | null>(AWA);
  const auth = {
    utilisateur,
    modifierInformations: vi.fn<AuthService['modifierInformations']>(),
    changerMotDePasse: vi.fn<AuthService['changerMotDePasse']>(),
    deconnecter: vi.fn<AuthService['deconnecter']>(),
    supprimerCompte: vi.fn<AuthService['supprimerCompte']>(),
  };

  async function afficher(): Promise<{ element: HTMLElement; stabiliser: () => Promise<void> }> {
    utilisateur.set(AWA);
    TestBed.configureTestingModule({
      imports: [MonCompte],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    const fixture = TestBed.createComponent(MonCompte);
    const stabiliser = async (): Promise<void> => {
      await fixture.whenStable();
      fixture.detectChanges();
    };
    await stabiliser();
    return { element: fixture.nativeElement, stabiliser };
  }

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('pré-remplit le formulaire, numéros lisibles, et enregistre les corrections', async () => {
    auth.modifierInformations.mockResolvedValue(undefined);
    const { element, stabiliser } = await afficher();

    bouton(element, 'Modifier mes informations').click();
    await stabiliser();

    expect(element.querySelector<HTMLInputElement>('#info-prenom')?.value).toBe('Awa');
    expect(element.querySelector<HTMLInputElement>('#info-telephone')?.value).toBe('77 000 00 02');
    expect(element.querySelector<HTMLInputElement>('#info-parent')?.value).toBe('76 111 22 33');

    saisir(element, 'info-email', 'awa@exemple.com');
    bouton(element, 'Enregistrer').click();
    await stabiliser();

    expect(auth.modifierInformations).toHaveBeenCalledWith({
      prenom: 'Awa',
      nom: 'Diop',
      telephone: '77 000 00 02',
      email: 'awa@exemple.com',
      telephone_parent: '76 111 22 33',
    });
    expect(element.querySelector('#info-prenom')).toBeNull();
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Vos informations ont été enregistrées.',
    );
  });

  it('exige au moins un téléphone ou un e-mail', async () => {
    const { element, stabiliser } = await afficher();
    bouton(element, 'Modifier mes informations').click();
    await stabiliser();

    saisir(element, 'info-telephone', '');
    bouton(element, 'Enregistrer').click();
    await stabiliser();

    expect(auth.modifierInformations).not.toHaveBeenCalled();
    expect(element.querySelector('#info-telephone-erreur')?.textContent).toContain(
      'numéro de téléphone ou votre adresse e-mail',
    );
  });

  it('affiche sous le bon champ les erreurs renvoyées par l’API', async () => {
    auth.modifierInformations.mockRejectedValue(
      new HttpErrorResponse({
        status: 422,
        error: { errors: { telephone: ['Un compte existe déjà avec ce numéro.'] } },
      }),
    );
    const { element, stabiliser } = await afficher();
    bouton(element, 'Modifier mes informations').click();
    await stabiliser();

    bouton(element, 'Enregistrer').click();
    await stabiliser();

    expect(element.querySelector('#info-telephone-erreur')?.textContent).toContain(
      'Un compte existe déjà avec ce numéro.',
    );
  });

  it('change le mot de passe après vérification des deux saisies', async () => {
    auth.changerMotDePasse.mockResolvedValue(undefined);
    const { element, stabiliser } = await afficher();
    bouton(element, 'Changer mon mot de passe').click();
    await stabiliser();

    saisir(element, 'mdp-actuel', 'motdepasse1');
    saisir(element, 'mdp-nouveau', 'nouveau2026');
    saisir(element, 'mdp-confirmation', 'nouveau2027');
    element.querySelector<HTMLFormElement>('app-mon-mot-de-passe form')!.requestSubmit();
    await stabiliser();

    expect(auth.changerMotDePasse).not.toHaveBeenCalled();
    expect(element.querySelector('#mdp-confirmation-erreur')?.textContent).toContain(
      'ne correspondent pas',
    );

    saisir(element, 'mdp-confirmation', 'nouveau2026');
    element.querySelector<HTMLFormElement>('app-mon-mot-de-passe form')!.requestSubmit();
    await stabiliser();

    expect(auth.changerMotDePasse).toHaveBeenCalledWith({
      mot_de_passe_actuel: 'motdepasse1',
      password: 'nouveau2026',
      password_confirmation: 'nouveau2026',
    });
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'Votre mot de passe a été changé.',
    );
  });
});
