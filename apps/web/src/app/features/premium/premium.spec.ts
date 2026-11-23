import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { Utilisateur } from '../../core/auth/utilisateur';
import { TARIFS, lignesPrix, prixDeDepart } from '../../core/offres';
import { Premium } from './premium';

const ELEVE: Utilisateur = {
  id: 3,
  prenom: 'Awa',
  nom: 'Diop',
  telephone: '+221770000001',
  email: null,
  role: 'apprenant',
  est_mineur: false,
  a_un_parcours: true,
  premium_jusqu_au: null,
};

async function afficher(utilisateur: Utilisateur | null): Promise<HTMLElement> {
  const courant = signal(utilisateur);
  TestBed.configureTestingModule({
    imports: [Premium],
    providers: [
      provideRouter([]),
      {
        provide: AuthService,
        useValue: {
          utilisateur: courant,
          premiumJusquAu: computed(() => courant()?.premium_jusqu_au ?? null),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(Premium);
  await fixture.whenStable();
  return fixture.nativeElement;
}

function lien(page: HTMLElement, texte: string): HTMLAnchorElement | undefined {
  return [...page.querySelectorAll('a')].find((a) => a.textContent?.includes(texte));
}

describe('Premium', () => {
  // Prix fixés par le porteur de projet ; chaque test qui les change les remet ensuite.
  const prixFixes = structuredClone(TARIFS);
  afterEach(() => {
    Object.assign(TARIFS, structuredClone(prixFixes));
  });

  it('compare les offres dans un tableau accessible', async () => {
    const page = await afficher(null);

    const lignes = [...page.querySelectorAll('tbody tr')].map((l) => l.textContent ?? '');
    expect(lignes.some((l) => l.includes('Corrigé détaillé') && l.includes('Non inclus'))).toBe(
      true,
    );
    expect(lignes.some((l) => l.includes('Les premières de chaque chapitre'))).toBe(true);
    expect(page.querySelectorAll('tbody th[scope="row"]').length).toBe(lignes.length);
  });

  it('affiche le prix mensuel et annuel de chaque cycle', async () => {
    const page = await afficher(null);
    const [mensuelle, annuelle] = [...page.querySelectorAll('app-carte-abonnement')];

    const lignes = [...mensuelle.querySelectorAll('.tarifs div')].map((l) =>
      [l.querySelector('dt')?.textContent?.trim(), l.querySelector('dd')?.textContent?.trim()].join(
        ' : ',
      ),
    );
    expect(lignes).toEqual([
      'Collège : 1 500 FCFA / mois',
      'Lycée : 2 500 FCFA / mois',
      'Université : 2 500 FCFA / mois',
    ]);
    const annuelles = [...annuelle.querySelectorAll('.tarifs dd')].map((d) =>
      d.textContent?.trim(),
    );
    expect(annuelles).toEqual(['15 000 FCFA / an', '25 000 FCFA / an', '25 000 FCFA / an']);
  });

  it('formate les prix, et ne montre « Dès … » que si un prix mensuel est fixé', () => {
    TARIFS.superieur.annuelle = null;

    expect(lignesPrix('annuelle')).toEqual([
      { cycle: 'Collège', prix: '15 000 FCFA / an' },
      { cycle: 'Lycée', prix: '25 000 FCFA / an' },
      { cycle: 'Université', prix: 'Prix bientôt disponible' },
    ]);
    expect(prixDeDepart()).toBe('Dès 1 500 FCFA / mois');

    for (const cycle of Object.values(TARIFS)) {
      cycle.mensuelle = null;
    }
    expect(lignesPrix('mensuelle')).toEqual([{ cycle: null, prix: 'Prix bientôt disponible' }]);
    expect(prixDeDepart()).toBeNull();
  });

  it('invite un visiteur à créer son compte gratuit', async () => {
    const page = await afficher(null);

    expect(lien(page, 'Créer mon compte gratuit')?.getAttribute('href')).toBe('/inscription');
    expect(lien(page, 'Poser une question')?.getAttribute('href')).toContain('https://wa.me/');
    expect(lien(page, 'Passer au Premium')).toBeUndefined();
  });

  it('prépare le message WhatsApp avec le compte de l’élève', async () => {
    const page = await afficher(ELEVE);

    const href = lien(page, 'Passer au Premium sur WhatsApp')!.getAttribute('href')!;
    const message = decodeURIComponent(href.split('?text=')[1]);
    expect(message).toBe(
      'Bonjour, je souhaite passer au Premium JàngTech. Mon compte : Awa Diop, +221770000001.',
    );
    expect(page.textContent).not.toContain('Créez votre compte gratuit');
  });

  it('affiche la date de fin et propose de prolonger quand le Premium est actif', async () => {
    const page = await afficher({ ...ELEVE, premium_jusqu_au: '2026-12-31' });

    expect(page.querySelector('[role="status"]')?.textContent).toContain('31/12/2026');
    const href = lien(page, 'Prolonger mon Premium')!.getAttribute('href')!;
    expect(decodeURIComponent(href)).toContain('je souhaite prolonger mon Premium');
  });
});
