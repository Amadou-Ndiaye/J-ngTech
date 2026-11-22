/**
 * Témoignages affichés sur la page d'accueil.
 *
 * ⚠️ Les témoignages marqués `exemple: true` sont PROVISOIRES : ils ont été écrits pour
 * montrer la mise en page et ne viennent pas de vrais élèves. La page affiche
 * « Exemple à remplacer » sur chacun d'eux.
 * Avant la mise en ligne : remplacer par de vrais témoignages (avec l'accord de la
 * personne, et celui d'un parent pour un mineur), puis mettre `exemple: false`.
 */
export interface Temoignage {
  prenom: string;
  classe: string;
  texte: string;
  exemple: boolean;
}

export const TEMOIGNAGES: readonly Temoignage[] = [
  {
    prenom: 'Prénom',
    classe: '3e',
    texte: 'Les leçons sont courtes et claires. Je révise sur mon téléphone avant les devoirs.',
    exemple: true,
  },
  {
    prenom: 'Prénom',
    classe: 'Terminale S2',
    texte: 'Les quiz me montrent tout de suite ce que je dois revoir avant le bac.',
    exemple: true,
  },
  {
    prenom: 'Prénom',
    classe: 'Licence 1',
    texte: 'Je retrouve les chapitres de mon semestre et je m’entraîne à mon rythme.',
    exemple: true,
  },
];
