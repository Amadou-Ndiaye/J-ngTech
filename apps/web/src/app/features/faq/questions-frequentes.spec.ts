import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { QuestionsFrequentes } from './questions-frequentes';

describe('QuestionsFrequentes', () => {
  let fixture: ComponentFixture<QuestionsFrequentes>;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [QuestionsFrequentes],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(QuestionsFrequentes);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  async function stabiliser(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  it('affiche chaque question, réponse repliée', async () => {
    http.expectOne('/api/questions-frequentes').flush({
      data: [
        {
          id: 1,
          question: 'Comment créer mon compte ?',
          reponse: 'Cliquez sur « Créer un compte ».',
        },
        { id: 2, question: 'J’ai oublié mon mot de passe.', reponse: 'Écrivez-nous.' },
      ],
    });
    await stabiliser();
    const page: HTMLElement = fixture.nativeElement;

    const resumes = [...page.querySelectorAll('summary')].map((s) => s.textContent?.trim());
    expect(resumes).toEqual(['Comment créer mon compte ?', 'J’ai oublié mon mot de passe.']);
    expect(page.querySelector('details')?.hasAttribute('open')).toBe(false);
    expect(page.querySelector('a[href^="https://wa.me/"]')).not.toBeNull();
  });

  it('prévient si les questions ne se chargent pas', async () => {
    http
      .expectOne('/api/questions-frequentes')
      .flush({ message: 'Erreur' }, { status: 500, statusText: 'Erreur' });
    await stabiliser();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
  });
});
