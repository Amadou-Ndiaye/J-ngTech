import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it("affiche le nom JàngTech dans l'en-tête", async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('header')?.textContent).toContain('JàngTech');
  });

  it('propose de se connecter ou de s’inscrire à un visiteur', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const nav = (fixture.nativeElement as HTMLElement).querySelector('nav')?.textContent ?? '';
    expect(nav).toContain('Connexion');
    expect(nav).toContain('Inscription');
    expect(nav).not.toContain('Mon compte');
  });

  it('affiche les six liens du menu principal', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const liens = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('.menu__liens a'),
    ].map((a) => a.textContent?.trim());

    expect(liens).toEqual(['Accueil', 'Collège', 'Lycée', 'Université', 'Catalogue', 'À propos']);

    const adresses = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('.menu__liens a'),
    ].map((lien) => lien.getAttribute('href'));
    expect(adresses).toEqual([
      '/',
      '/cours?cycle=moyen',
      '/cours?cycle=secondaire',
      '/cours?cycle=superieur',
      '/cours',
      '/#pourquoi',
    ]);
  });

  it('affiche le slogan de JàngTech', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Apprendre, progresser et réussir.',
    );
  });

  it('affiche le pied de page avec les documents légaux et WhatsApp', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const pied = (fixture.nativeElement as HTMLElement).querySelector('footer');
    const liens = [...(pied?.querySelectorAll('a') ?? [])].map((a) => a.getAttribute('href'));

    expect(liens).toContain('/conditions-utilisation');
    expect(liens).toContain('/confidentialite');
    expect(liens).toContain('https://wa.me/221775887104');
  });

  it('ouvre et ferme le menu sur téléphone avec le bouton', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const bouton = element.querySelector<HTMLButtonElement>(
      'button[aria-controls="menu-principal"]',
    );
    const menu = element.querySelector('#menu-principal');

    expect(bouton?.getAttribute('aria-expanded')).toBe('false');
    expect(menu?.classList).not.toContain('menu--ouvert');

    bouton?.click();
    await fixture.whenStable();
    expect(bouton?.getAttribute('aria-expanded')).toBe('true');
    expect(menu?.classList).toContain('menu--ouvert');
    expect(bouton?.textContent).toContain('Fermer le menu');

    bouton?.click();
    await fixture.whenStable();
    expect(bouton?.getAttribute('aria-expanded')).toBe('false');
  });
});
