import { OptionChoix } from './ressource/ressource';
import { PROGRAMMES, cycleDuNiveauChoisi } from './configs';

const NIVEAUX: OptionChoix[] = [
  { valeur: 1, libelle: '3e', donnees: { id: 1, cycle: { code: 'moyen' } } },
  { valeur: 2, libelle: 'Terminale', donnees: { id: 2, cycle: { code: 'secondaire' } } },
  { valeur: 3, libelle: 'Licence 1', donnees: { id: 3, cycle: { code: 'superieur' } } },
];

/** Clés des champs du programme affichés quand on choisit un niveau donné. */
function champsAffichesPour(niveauId: number | null): string[] {
  const valeurs = { niveau_id: niveauId };
  const options = { niveau_id: NIVEAUX };
  return PROGRAMMES.champs
    .filter((champ) => !champ.visibleSi || champ.visibleSi(valeurs, options))
    .map((champ) => champ.cle);
}

describe('Configuration du programme', () => {
  it('retrouve le cycle du niveau choisi', () => {
    expect(cycleDuNiveauChoisi({ niveau_id: 2 }, { niveau_id: NIVEAUX })).toBe('secondaire');
    expect(cycleDuNiveauChoisi({ niveau_id: null }, { niveau_id: NIVEAUX })).toBeNull();
  });

  it('au collège : seulement le niveau et la matière', () => {
    expect(champsAffichesPour(1)).toEqual(['niveau_id', 'matiere_id']);
  });

  it('au lycée : la série en plus', () => {
    expect(champsAffichesPour(2)).toEqual(['niveau_id', 'matiere_id', 'serie_id']);
  });

  it('dans le supérieur : filière, semestre, crédits et UE', () => {
    expect(champsAffichesPour(3)).toEqual([
      'niveau_id',
      'matiere_id',
      'filiere_id',
      'semestre',
      'credits',
      'unite_enseignement_id',
    ]);
  });

  it('sans niveau choisi : seulement le niveau et la matière', () => {
    expect(champsAffichesPour(null)).toEqual(['niveau_id', 'matiere_id']);
  });
});
