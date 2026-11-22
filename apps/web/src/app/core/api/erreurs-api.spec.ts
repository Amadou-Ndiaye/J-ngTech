import { HttpErrorResponse } from '@angular/common/http';

import { lireErreursApi } from './erreurs-api';

describe('lireErreursApi', () => {
  it('lit le premier message de chaque champ (422)', () => {
    const erreur = new HttpErrorResponse({
      status: 422,
      error: { errors: { telephone: ['Déjà utilisé.', 'Autre'], password: ['Trop court.'] } },
    });

    expect(lireErreursApi(erreur)).toEqual({
      champs: { telephone: 'Déjà utilisé.', password: 'Trop court.' },
      general: null,
    });
  });

  it('affiche le message de l’API quand il y a trop de tentatives (429)', () => {
    const erreur = new HttpErrorResponse({
      status: 429,
      error: { message: 'Réessayez plus tard.' },
    });
    expect(lireErreursApi(erreur).general).toBe('Réessayez plus tard.');
  });

  it('signale un problème de connexion internet (statut 0)', () => {
    const erreur = new HttpErrorResponse({ status: 0 });
    expect(lireErreursApi(erreur).general).toContain('Connexion impossible');
  });

  it('donne un message générique pour une autre erreur', () => {
    expect(lireErreursApi(new Error('boum')).general).toContain('Une erreur est survenue');
  });
});
