/** « +221770000002 » → « 77 000 00 02 ». Renvoie '' si ce n'est pas un numéro sénégalais. */
export function numeroLisible(numero: string | null | undefined): string {
  const chiffres = (numero ?? '').replace(/^\+221/, '');
  return /^\d{9}$/.test(chiffres)
    ? chiffres.replace(/^(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4')
    : '';
}
