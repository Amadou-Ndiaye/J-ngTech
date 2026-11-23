import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MesStatistiquesPage } from './mes-statistiques';
import { MesStatistiques, ecart, jourCourt } from './statistiques';

const STATS: MesStatistiques = {
  resume: { lecons_terminees: 3, quiz_faits: 2, essais: 5, score_moyen: 75, jours_actifs_30: 4 },
  semaines: [
    { debut: '2026-09-28', lecons: 0, essais: 0 },
    { debut: '2026-10-05', lecons: 0, essais: 0 },
    { debut: '2026-10-12', lecons: 0, essais: 0 },
    { debut: '2026-10-19', lecons: 0, essais: 0 },
    { debut: '2026-10-26', lecons: 0, essais: 0 },
    { debut: '2026-11-02', lecons: 1, essais: 1 },
    { debut: '2026-11-16', lecons: 1, essais: 0 },
    { debut: '2026-11-23', lecons: 1, essais: 4 },
  ],
  matieres: [
    {
      id: 2,
      libelle: 'Mathématiques',
      score: 75,
      maitrise: 'en_cours',
      lecons_terminees: 3,
      nombre_lecons: 12,
      quiz_faits: 2,
      nombre_quiz: 8,
      chapitres: { maitrise: 1, en_cours: 1, a_revoir: 0, non_commence: 4 },
    },
  ],
  evolution: [
    {
      exercice_id: 9,
      titre: 'Quiz équations',
      essais: 3,
      premier: 50,
      dernier: 100,
      meilleur: 100,
    },
  ],
};

describe('MesStatistiquesPage', () => {
  let fixture: ComponentFixture<MesStatistiquesPage>;
  let http: HttpTestingController;

  async function afficher(
    reponse: (requete: ReturnType<HttpTestingController['expectOne']>) => void,
  ) {
    TestBed.configureTestingModule({
      imports: [MesStatistiquesPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MesStatistiquesPage);
    TestBed.tick();
    reponse(http.expectOne('/api/moi/statistiques'));
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  afterEach(() => http.verify());

  it('affiche les chiffres clés, le graphique, les matières et l’évolution', async () => {
    const element = await afficher((r) => r.flush({ data: STATS }));

    const chiffres = element.querySelector('.chiffres')!.textContent!.replace(/\s+/g, ' ');
    expect(chiffres).toMatch(/3\s*leçons terminées/);
    expect(chiffres).toMatch(/2\s*quiz faits \(5 essais\)/);
    expect(chiffres).toContain('75 %');
    expect(chiffres).toMatch(/4\s*jours d/);

    const colonnes = element.querySelectorAll('.graphique li');
    expect(colonnes).toHaveLength(8);
    expect(colonnes[7].textContent).toContain('Cette semaine');
    expect(colonnes[7].querySelector('.valeur')?.textContent).toContain('5');
    expect(colonnes[7].querySelector<HTMLElement>('.barre')!.style.height).toBe('100%');
    expect(colonnes[6].querySelector<HTMLElement>('.barre')!.style.height).toBe('20%');

    expect(element.querySelector('a[href="/matieres/2"]')?.textContent).toContain('Mathématiques');
    expect(element.textContent).toContain('Leçons terminées : 3 / 12');
    expect(element.textContent).toContain('4 non');
    expect(element.querySelector('a[href="/exercices/9"]')?.textContent).toContain(
      'Quiz équations',
    );
    expect(element.textContent).toContain('+50 points');
  });

  it('présente le Premium à un compte gratuit', async () => {
    const element = await afficher((r) =>
      r.flush({ message: 'Réservé.', premium: true }, { status: 403, statusText: 'Forbidden' }),
    );

    expect(element.textContent).toContain('réservées aux abonnés Premium');
    expect(element.querySelector('a[href="/premium"]')).not.toBeNull();
    expect(element.querySelector('.chiffres')).toBeNull();
  });
});

describe('statistiques : formats', () => {
  it('écrit les dates et les écarts simplement', () => {
    expect(jourCourt('2026-11-23')).toBe('23 nov.');
    expect(ecart(50, 100)).toBe('+50 points');
    expect(ecart(60, 59)).toBe('−1 point');
    expect(ecart(40, 40)).toBe('stable');
  });
});
