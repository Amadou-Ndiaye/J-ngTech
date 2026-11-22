import { FormControl } from '@angular/forms';

import { motDePasseSolide, telephoneSenegal } from './validateurs';

const validerTelephone = (valeur: string) => telephoneSenegal(new FormControl(valeur));
const validerMotDePasse = (valeur: string) => motDePasseSolide(new FormControl(valeur));

describe('telephoneSenegal', () => {
  it.each(['771234567', '77 123 45 67', '+221 77 123 45 67', '00221771234567', '78.000.00.00'])(
    'accepte %s',
    (numero) => expect(validerTelephone(numero)).toBeNull(),
  );

  it.each(['33 123 45 67', '77 123 45 6', '77 123 45 678', '+33 6 12 34 56 78', 'abc'])(
    'refuse %s',
    (numero) => expect(validerTelephone(numero)).toEqual({ telephoneSenegal: true }),
  );

  it('laisse un champ vide à Validators.required', () => {
    expect(validerTelephone('')).toBeNull();
  });
});

describe('motDePasseSolide', () => {
  it.each(['motdepasse1', 'Jàng2026', 'a1b2c3d4'])('accepte %s', (mdp) =>
    expect(validerMotDePasse(mdp)).toBeNull(),
  );

  it.each(['court1', 'sanschiffre', '12345678'])('refuse %s', (mdp) =>
    expect(validerMotDePasse(mdp)).toEqual({ motDePasseSolide: true }),
  );
});
