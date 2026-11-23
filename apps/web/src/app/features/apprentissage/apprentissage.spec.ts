import { HttpErrorResponse } from '@angular/common/http';
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PageExercice, PageLecon, PageMatiere, PageSujet, ResultatExercice } from './apprentissage';
import { ApprentissageService } from './apprentissage.service';
import { Exercice } from './exercice';
import { Lecon } from './lecon';
import { Matiere } from './matiere';
import { Sujet } from './sujet';

async function stabiliser<T>(fixture: ComponentFixture<T>): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
}

const service = {
  matiere: vi.fn<(id: number) => Promise<PageMatiere>>(),
  lecon: vi.fn<(id: number) => Promise<PageLecon>>(),
  terminerLecon: vi.fn<(id: number) => Promise<void>>(),
  exercice: vi.fn<(id: number) => Promise<PageExercice>>(),
  sujet: vi.fn<(id: number) => Promise<PageSujet>>(),
  repondre: vi.fn<(id: number, r: Record<number, number>) => Promise<ResultatExercice>>(),
};

async function afficher<T>(composant: Type<T>): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({
    imports: [composant],
    providers: [provideRouter([]), { provide: ApprentissageService, useValue: service }],
  });
  const fixture = TestBed.createComponent(composant);
  fixture.componentRef.setInput('id', '7');
  await stabiliser(fixture);
  return fixture;
}

const LECON: PageLecon = {
  id: 7,
  titre: 'Résoudre une équation',
  contenu: '## Méthode\n\nOn isole $x$.',
  video_youtube_id: null,
  documents: [],
  images: [],
  statut: 'demonstration',
  source: null,
  premium: false,
  terminee: false,
  chapitre: { id: 1, titre: 'Équations' },
  matiere: { programme_id: 3, libelle: 'Mathématiques', niveau: '3e' },
  precedente_id: null,
  suivante_id: 8,
};

const EXERCICE: PageExercice = {
  id: 7,
  titre: 'Quiz Équations',
  statut: 'demonstration',
  source: null,
  chapitre: { id: 1, titre: 'Équations' },
  matiere: { programme_id: 3, libelle: 'Mathématiques' },
  dernier_score: null,
  questions: [
    { id: 11, enonce: 'Combien font $2+2$ ?', choix: ['3', '4'] },
    { id: 12, enonce: 'Et $3 \\times 3$ ?', choix: ['9', '6'] },
  ],
};

function cocher(element: HTMLElement, question: number, choix: number): void {
  const radios = element.querySelectorAll<HTMLInputElement>(`input[name="question-${question}"]`);
  radios[choix - 1].click();
}

async function valider(fixture: ComponentFixture<Exercice>): Promise<void> {
  (fixture.nativeElement as HTMLElement)
    .querySelector('form')!
    .dispatchEvent(new Event('submit', { cancelable: true }));
  await stabiliser(fixture);
}

describe('Leçon', () => {
  beforeEach(() => {
    service.lecon.mockReset().mockResolvedValue(LECON);
    service.terminerLecon.mockReset().mockResolvedValue();
  });

  it('affiche le contenu, ses formules et le statut « démonstration »', async () => {
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    expect(element.querySelector('h1')?.textContent).toContain('Résoudre une équation');
    expect(element.querySelector('.contenu-riche h2')?.textContent).toBe('Méthode');
    expect(element.querySelector('.katex')).not.toBeNull();
    expect(element.textContent).toContain('Contenu de démonstration.');
    expect(element.querySelector('a[href="/lecons/8"]')).not.toBeNull();
  });

  it('affiche le schéma de la leçon à l’endroit de son code, avec sa description', async () => {
    service.lecon.mockResolvedValue({
      ...LECON,
      contenu: 'Observez la figure.\n\n[[image 5]]\n\nOn en déduit…',
      images: [
        { id: 5, description: 'Triangle ABC', legende: 'Figure 1', largeur: 400, hauteur: 300 },
      ],
    });
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    const image = element.querySelector<HTMLImageElement>('.contenu-riche figure img');
    expect(image?.getAttribute('src')).toBe('/api/images/5');
    expect(image?.getAttribute('alt')).toBe('Triangle ABC');
    expect(image?.getAttribute('loading')).toBe('lazy');
    expect(element.querySelector('.contenu-riche figcaption')?.textContent).toBe('Figure 1');
    const blocs = [...element.querySelectorAll('.contenu-riche > *')].map((e) => e.tagName);
    expect(blocs).toEqual(['P', 'FIGURE', 'P']);
  });

  it("l'apprenant marque la leçon comme terminée", async () => {
    const fixture = await afficher(Lecon);
    const element: HTMLElement = fixture.nativeElement;

    [...element.querySelectorAll('button')]
      .find((b) => b.textContent?.includes("J'ai terminé"))!
      .click();
    await stabiliser(fixture);

    expect(service.terminerLecon).toHaveBeenCalledWith(7);
    expect(element.textContent).toContain('Leçon terminée');
  });

  it("n'affiche ni vidéo ni documents quand la leçon n'en a pas", async () => {
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    expect(element.textContent).not.toContain('Regarder la vidéo');
    expect(element.textContent).not.toContain('Documents PDF');
  });

  it('charge la vidéo YouTube seulement au clic', async () => {
    service.lecon.mockResolvedValue({ ...LECON, video_youtube_id: 'dQw4w9WgXcQ' });
    const fixture = await afficher(Lecon);
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('iframe')).toBeNull();
    [...element.querySelectorAll('button')]
      .find((b) => b.textContent?.includes('Regarder la vidéo'))!
      .click();
    await stabiliser(fixture);

    expect(element.querySelector('iframe')?.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0',
    );
  });

  it('ne montre pas de vidéo si son identifiant YouTube est invalide', async () => {
    service.lecon.mockResolvedValue({ ...LECON, video_youtube_id: 'pas-valide' });
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    expect(element.querySelector('#titre-video')).toBeNull();
    expect(element.querySelector('app-carte-video')).toBeNull();
  });

  it('présente la vidéo et chaque PDF dans leur propre carte', async () => {
    service.lecon.mockResolvedValue({
      ...LECON,
      video_youtube_id: 'dQw4w9WgXcQ',
      documents: [
        { id: 4, titre: 'Fiche de révision', taille: 870_000 },
        { id: 5, titre: 'Exercices', taille: 1_200_000 },
      ],
    });
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    expect(element.querySelector('app-carte-video h3')?.textContent).toContain(LECON.titre);
    expect(element.querySelectorAll('app-carte-pdf').length).toBe(2);
  });

  it('propose d’ouvrir et de télécharger chaque PDF', async () => {
    service.lecon.mockResolvedValue({
      ...LECON,
      documents: [{ id: 4, titre: 'Fiche de révision', taille: 870_000 }],
    });
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    expect(element.textContent).toContain('Fiche de révision');
    expect(element.textContent).toContain('(PDF, 850 Ko)');
    expect(element.querySelector('a[href="/api/documents/4"]')?.getAttribute('target')).toBe(
      '_blank',
    );
    expect(element.querySelector('a[href="/api/documents/4?telecharger=1"]')).not.toBeNull();
  });

  it('explique quand une leçon est réservée au Premium', async () => {
    service.lecon.mockRejectedValue(
      new HttpErrorResponse({
        status: 403,
        error: { message: 'Ce contenu est réservé aux abonnés Premium.', premium: true },
      }),
    );
    const element: HTMLElement = (await afficher(Lecon)).nativeElement;

    expect(element.textContent).toContain('Leçon réservée au Premium');
    expect(element.querySelector('a[href="/premium"]')).not.toBeNull();
  });
});

describe('Exercice', () => {
  beforeEach(() => {
    localStorage.clear();
    service.exercice.mockReset().mockResolvedValue(EXERCICE);
    service.repondre.mockReset();
  });

  it("l'apprenant fait un quiz et voit sa note et la correction", async () => {
    service.repondre.mockResolvedValue({
      score: 50,
      bonnes: 1,
      total: 2,
      maitrise: 'en_cours',
      corriges_detailles: false,
      corrections: [
        { question_id: 11, reponse: 2, bonne_reponse: 2, correcte: true, explication: null },
        { question_id: 12, reponse: 2, bonne_reponse: 1, correcte: false, explication: null },
      ],
    });
    const fixture = await afficher(Exercice);
    const element: HTMLElement = fixture.nativeElement;

    cocher(element, 11, 2);
    cocher(element, 12, 2);
    await valider(fixture);

    expect(service.repondre).toHaveBeenCalledWith(7, { 11: 2, 12: 2 });
    expect(element.textContent).toContain('Votre note : 50 %');
    expect(element.textContent).toContain('La bonne réponse était le choix 1.');
    expect(element.textContent).toContain('réservés au');
    expect(localStorage.getItem('jangtech-exercice-7')).toBeNull();
  });

  it('garde les réponses si la connexion coupe pendant l’envoi', async () => {
    service.repondre.mockRejectedValue(new HttpErrorResponse({ status: 0 }));
    const fixture = await afficher(Exercice);
    const element: HTMLElement = fixture.nativeElement;

    cocher(element, 11, 2);
    await valider(fixture);

    expect(element.textContent).toContain('vos réponses sont gardées');
    expect(JSON.parse(localStorage.getItem('jangtech-exercice-7')!)).toEqual({ 11: 2 });
  });

  it('retrouve les réponses gardées en revenant sur la page', async () => {
    localStorage.setItem('jangtech-exercice-7', JSON.stringify({ 12: 1 }));
    const element: HTMLElement = (await afficher(Exercice)).nativeElement;

    const radios = element.querySelectorAll<HTMLInputElement>('input[name="question-12"]');
    expect(radios[0].checked).toBe(true);
  });
});

describe('Matière', () => {
  it('montre le plan complet, avec les contenus Premium verrouillés', async () => {
    service.matiere.mockReset().mockResolvedValue({
      id: 7,
      matiere: 'Mathématiques',
      niveau: '3e',
      semestre: null,
      credits: null,
      premium_actif: false,
      competences: [{ code: 'C1', libelle: 'Résoudre des problèmes' }],
      examen: 'BFEM',
      sujets: [
        {
          id: 3,
          titre: 'Sujet type n° 1',
          duree_minutes: 120,
          statut: 'demonstration',
          ouvert: false,
        },
      ],
      score: 40,
      maitrise: 'a_revoir',
      chapitres: [
        {
          id: 1,
          titre: 'Équations',
          resume: null,
          objectifs: ['Résoudre une équation du premier degré'],
          score: 40,
          maitrise: 'a_revoir',
          lecons: [
            {
              id: 1,
              titre: 'Leçon ouverte',
              statut: 'demonstration',
              premium: false,
              ouverte: true,
              etat: 'terminee',
              video: true,
              nombre_documents: 2,
            },
            {
              id: 2,
              titre: 'Leçon fermée',
              statut: 'demonstration',
              premium: true,
              ouverte: false,
              etat: null,
              video: false,
              nombre_documents: 0,
            },
          ],
          exercices: [
            {
              id: 5,
              titre: 'Quiz',
              statut: 'demonstration',
              premium: false,
              ouvert: true,
              score: 40,
            },
          ],
        },
      ],
    });
    const element: HTMLElement = (await afficher(Matiere)).nativeElement;

    expect(element.querySelector('a[href="/lecons/1"]')?.textContent).toContain('Leçon ouverte');
    expect(element.querySelector('a[href="/lecons/2"]')).toBeNull();
    expect(element.textContent).toContain('🔒 Leçon fermée');
    expect(element.textContent).toContain('Quiz : à revoir');
    expect(element.textContent).toContain('Dernier score : 40 %');
    expect(element.textContent).toContain('▶ Vidéo');
    expect(element.textContent).toContain('PDF ×2');
  });

  it('montre les compétences visées et les objectifs du chapitre', async () => {
    const element: HTMLElement = (await afficher(Matiere)).nativeElement;

    const competences = element.querySelector('[aria-labelledby="competences-visees"]');
    expect(competences?.textContent).toContain('C1');
    expect(competences?.textContent).toContain('Résoudre des problèmes');
    expect(element.querySelector('.objectifs')?.textContent).toContain(
      'Résoudre une équation du premier degré',
    );
  });

  it('liste les sujets d’examen, verrouillés sans Premium', async () => {
    const element: HTMLElement = (await afficher(Matiere)).nativeElement;
    const section = element.querySelector('[aria-labelledby="sujets-examen"]')!;

    expect(section.querySelector('h2')?.textContent).toContain('au BFEM');
    expect(section.textContent).toContain('🔒 Sujet type n° 1');
    expect(section.textContent).toContain('2 h');
    expect(section.querySelector('a[href="/sujets/3"]')).toBeNull();
    expect(section.querySelector('a[href="/premium"]')).not.toBeNull();
  });
});

const SUJET: PageSujet = {
  id: 7,
  titre: 'Sujet type n° 1',
  examen: 'BFEM',
  duree_minutes: 90,
  enonce: 'Résoudre $2x + 3 = 7$.',
  enonce_pdf: null,
  corrige: 'La solution est $x = 2$.',
  corrige_pdf: { taille: 2048 },
  statut: 'demonstration',
  source: null,
  matiere: { programme_id: 4, libelle: 'Mathématiques', niveau: '3e' },
};

describe('Sujet', () => {
  it('montre l’énoncé et ne dévoile le corrigé qu’à la demande', async () => {
    service.sujet.mockReset().mockResolvedValue(SUJET);
    const fixture = await afficher(Sujet);
    const element: HTMLElement = fixture.nativeElement;

    expect(service.sujet).toHaveBeenCalledWith(7);
    expect(element.querySelector('h1')?.textContent).toContain('Sujet type n° 1');
    expect(element.textContent).toContain('Entraînement au BFEM');
    expect(element.textContent).toContain('Durée : 1 h 30');
    expect(element.textContent).not.toContain('La solution est');

    const bouton = [...element.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Voir le corrigé'),
    )!;
    expect(bouton.getAttribute('aria-expanded')).toBe('false');
    bouton.click();
    await stabiliser(fixture);

    expect(bouton.getAttribute('aria-expanded')).toBe('true');
    expect(element.textContent).toContain('La solution est');
    expect(
      element.querySelector('a[href="/api/sujets/7/pdf/corrige?telecharger=1"]'),
    ).not.toBeNull();
  });

  it('invite à passer au Premium si le sujet est réservé', async () => {
    service.sujet.mockReset().mockRejectedValue(
      new HttpErrorResponse({
        status: 403,
        error: { message: 'Ce contenu est réservé aux abonnés Premium.', premium: true },
      }),
    );
    const element: HTMLElement = (await afficher(Sujet)).nativeElement;

    expect(element.querySelector('h1')?.textContent).toContain('Sujet réservé au Premium');
    expect(element.querySelector('a[href="/premium"]')).not.toBeNull();
  });
});

describe('Contenu introuvable', () => {
  const PAGES = [
    { nom: 'Matière', composant: Matiere, appel: service.matiere },
    { nom: 'Leçon', composant: Lecon, appel: service.lecon },
    { nom: 'Exercice', composant: Exercice, appel: service.exercice },
    { nom: 'Sujet', composant: Sujet, appel: service.sujet },
  ] as const;

  it.each(PAGES)(
    '$nom : la page garde un titre et explique le problème',
    async ({ composant, appel }) => {
      appel.mockRejectedValue(new HttpErrorResponse({ status: 404 }));
      const element: HTMLElement = (await afficher(composant as Type<unknown>)).nativeElement;

      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Contenu indisponible');
      expect(element.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
        'Ce contenu est introuvable.',
      );
    },
  );
});
