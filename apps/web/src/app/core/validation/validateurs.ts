import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Numéro mobile sénégalais : 9 chiffres commençant par 7, avec ou sans +221 / 00221.
 * Espaces, points et tirets sont acceptés (ex. « 77 123 45 67 »).
 * La vérification définitive est refaite par l'API.
 */
export const telephoneSenegal: ValidatorFn = (
  controle: AbstractControl,
): ValidationErrors | null => {
  const valeur = String(controle.value ?? '');
  if (valeur === '') {
    return null; // Le caractère obligatoire est géré par Validators.required.
  }

  const chiffres = valeur.replace(/[\s.\-()]/g, '').replace(/^(\+221|00221)/, '');
  return /^7\d{8}$/.test(chiffres) ? null : { telephoneSenegal: true };
};

/** Au moins 8 caractères, dont au moins une lettre et un chiffre. */
export const motDePasseSolide: ValidatorFn = (
  controle: AbstractControl,
): ValidationErrors | null => {
  const valeur = String(controle.value ?? '');
  if (valeur === '') {
    return null;
  }

  const solide = valeur.length >= 8 && /\p{L}/u.test(valeur) && /\d/.test(valeur);
  return solide ? null : { motDePasseSolide: true };
};
