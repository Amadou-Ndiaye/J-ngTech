import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ConditionsUtilisation } from './conditions-utilisation';

async function afficher(): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [ConditionsUtilisation],
    providers: [provideRouter([])],
  });
  const fixture = TestBed.createComponent(ConditionsUtilisation);
  await fixture.whenStable();
  return fixture.nativeElement;
}

describe('Conditions d’utilisation', () => {
  it('se présente clairement comme un brouillon à faire relire', async () => {
    const page = await afficher();

    expect(page.querySelector('[role="note"]')?.textContent).toContain(
      'Brouillon – à faire relire avant le lancement.',
    );
    expect(page.textContent).not.toContain('en cours de rédaction');
  });

  it('décrit le fonctionnement réel : compte, mineurs, Premium, contenus', async () => {
    const titres = [...(await afficher()).querySelectorAll('h2')].map((h) => h.textContent?.trim());

    expect(titres).toEqual([
      'Le service',
      'Votre compte',
      'Élèves mineurs',
      'Gratuit et Premium',
      'Les contenus',
      "Règles d'utilisation",
      'Vos données personnelles',
      'Disponibilité du site',
      'Nous contacter',
      'À compléter avant le lancement',
    ]);
  });

  it('renvoie vers les prix, la confidentialité et Mon compte, sans afficher le numéro WhatsApp', async () => {
    const page = await afficher();
    const liens = [...page.querySelectorAll('a')].map((a) => a.getAttribute('href'));

    expect(liens).toEqual(expect.arrayContaining(['/premium', '/confidentialite', '/mon-compte']));
    expect(liens.some((l) => l?.startsWith('https://wa.me/'))).toBe(true);
    // Le numéro n'apparaît jamais en clair dans le texte.
    expect(page.textContent).not.toMatch(/\d{2}\s?\d{3}\s?\d{2}\s?\d{2}/);
  });

  it('n’invente rien : les points inconnus sont listés « à compléter »', async () => {
    const page = await afficher();
    const titre = [...page.querySelectorAll('h2')].find((h) =>
      h.textContent?.includes('À compléter'),
    );
    const aCompleter = titre!.nextElementSibling!;

    expect(aCompleter.textContent).toContain('qui édite JàngTech');
    expect(aCompleter.textContent).toContain('remboursé');
    expect(aCompleter.textContent).toContain('droit applicable');
  });
});
