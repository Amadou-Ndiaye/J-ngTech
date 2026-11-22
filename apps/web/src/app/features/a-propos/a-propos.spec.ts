import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { APropos } from './a-propos';

async function afficher(
  chiffres: 'erreur' | object = { niveaux: 12, matieres: 2, lecons: 9, exercices: 7 },
) {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
  });
  const fixture = TestBed.createComponent(APropos);
  TestBed.tick();
  const requete = TestBed.inject(HttpTestingController).expectOne('/api/chiffres');
  if (chiffres === 'erreur') {
    requete.flush(null, { status: 500, statusText: 'Erreur' });
  } else {
    requete.flush({ data: chiffres });
  }
  await fixture.whenStable();
  return fixture;
}

describe('APropos', () => {
  afterEach(() => vi.restoreAllMocks());

  it('présente JàngTech, sa mission et sa vision', async () => {
    const page = (await afficher()).nativeElement as HTMLElement;

    expect(page.querySelector('h1')?.textContent).toContain('Apprendre, progresser et réussir.');
    expect(page.textContent).toContain('Notre mission');
    expect(page.textContent).toContain('Notre vision');
    expect(page.textContent).toContain('Pourquoi JàngTech');
  });

  it("affiche les vrais chiffres de l'API", async () => {
    const page = (await afficher()).nativeElement as HTMLElement;
    const tuiles = [...page.querySelectorAll('.chiffres div')].map(
      (d) =>
        `${d.querySelector('dt')?.textContent?.trim()} ${d.querySelector('dd')?.textContent?.trim()}`,
    );

    expect(tuiles).toEqual(['Niveaux 12', 'Leçons publiées 9', 'Exercices corrigés 7']);
  });

  it("cache les chiffres si l'API ne répond pas", async () => {
    const page = (await afficher('erreur')).nativeElement as HTMLElement;

    expect(page.querySelector('.chiffres')).toBeNull();
  });

  it("n'ouvre pas WhatsApp si le message est vide, et affiche l'erreur", async () => {
    const fixture = await afficher();
    const page = fixture.nativeElement as HTMLElement;
    const ouvrir = vi.spyOn(window, 'open').mockReturnValue(null);

    page.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(ouvrir).not.toHaveBeenCalled();
    expect(page.querySelector('#contact-message-erreur')?.textContent).toContain(
      'Écrivez votre message.',
    );
    expect(page.querySelector('#contact-message')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('ouvre WhatsApp avec le message déjà rédigé', async () => {
    const fixture = await afficher();
    const page = fixture.nativeElement as HTMLElement;
    const ouvrir = vi.spyOn(window, 'open').mockReturnValue(null);

    const saisir = (id: string, valeur: string) => {
      const champ = page.querySelector(`#${id}`) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | HTMLSelectElement;
      champ.value = valeur;
      champ.dispatchEvent(new Event(champ instanceof HTMLSelectElement ? 'change' : 'input'));
    };
    saisir('contact-prenom', 'Awa');
    saisir('contact-profil', 'Parent');
    saisir('contact-message', 'Mon fils est en 3e, par où commencer ?');
    page.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(ouvrir).toHaveBeenCalledTimes(1);
    const lien = String(ouvrir.mock.calls[0][0]);
    expect(lien.startsWith('https://wa.me/221775887104?text=')).toBe(true);
    const texte = decodeURIComponent(lien.split('?text=')[1]);
    expect(texte).toContain('Mon fils est en 3e, par où commencer ?');
    expect(texte).toContain('— Awa (Parent)');
  });
});
