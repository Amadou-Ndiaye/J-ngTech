/**
 * Offres Gratuit et Premium (cahier des charges, section 7).
 *
 * PRIX du Premium, en FCFA, selon le cycle de l'élève. Décision du porteur de projet
 * (23/11/2026) : collège 1 500 FCFA par mois ; lycée et université 2 500 FCFA par mois.
 * Prix annuel pas encore fixé. Tant qu'un prix vaut null, le site affiche
 * « Prix bientôt disponible ». Pour le fixer, remplacer null par le montant, ex. annuelle: 15000.
 */
export const TARIFS: Record<CycleTarif, Record<Formule, number | null>> = {
  moyen: { mensuelle: 1500, annuelle: null },
  secondaire: { mensuelle: 2500, annuelle: null },
  superieur: { mensuelle: 2500, annuelle: null },
};

export type Formule = 'mensuelle' | 'annuelle';
export type CycleTarif = 'moyen' | 'secondaire' | 'superieur';

/** Une ligne de prix : « Collège » → « 1 500 FCFA / mois ». */
export interface LignePrix {
  /** Cycle concerné ; null quand la ligne vaut pour tous (« Prix bientôt disponible »). */
  cycle: string | null;
  prix: string;
}

const NOMS_CYCLES: Record<CycleTarif, string> = {
  moyen: $localize`:@@offres.cycleCollege:Collège`,
  secondaire: $localize`:@@offres.cycleLycee:Lycée`,
  superieur: $localize`:@@offres.cycleUniversite:Université`,
};

/** Montant lisible : 1500 → « 1 500 FCFA / mois ». */
export function libelleMontant(montant: number, formule: Formule): string {
  const chiffres = montant.toLocaleString('fr-FR').replace(/\s/g, ' ');
  return formule === 'mensuelle'
    ? $localize`:@@offres.montantParMois:${chiffres}:montant: FCFA / mois`
    : $localize`:@@offres.montantParAn:${chiffres}:montant: FCFA / an`;
}

/** « Dès 1 500 FCFA / mois » : plus petit prix mensuel fixé, ou null s'il n'y en a aucun. */
export function prixDeDepart(): string | null {
  const montants = Object.values(TARIFS)
    .map((t) => t.mensuelle)
    .filter((m): m is number => m !== null);
  if (!montants.length) {
    return null;
  }
  const prix = libelleMontant(Math.min(...montants), 'mensuelle');
  return $localize`:@@offres.desPrix:Dès ${prix}:prix:`;
}

/**
 * Prix d'une formule, cycle par cycle. Si aucun cycle n'a de prix fixé :
 * une seule ligne « Prix bientôt disponible » (aucun prix inventé).
 */
export function lignesPrix(formule: Formule): LignePrix[] {
  const cycles = Object.keys(TARIFS) as CycleTarif[];
  if (cycles.every((c) => TARIFS[c][formule] === null)) {
    return [
      { cycle: null, prix: $localize`:@@offres.prixBientotDisponible:Prix bientôt disponible` },
    ];
  }
  return cycles.map((c) => {
    const montant = TARIFS[c][formule];
    return {
      cycle: NOMS_CYCLES[c],
      prix:
        montant === null
          ? $localize`:@@offres.prixBientotDisponible:Prix bientôt disponible`
          : libelleMontant(montant, formule),
    };
  });
}

/** Une ligne du tableau comparatif : true = inclus, false = non inclus, texte = précision. */
export interface LigneComparaison {
  element: string;
  gratuit: boolean | string;
  premium: boolean | string;
}

/** Uniquement ce que la plateforme fait réellement aujourd'hui. */
export const COMPARAISON: LigneComparaison[] = [
  {
    element: $localize`:@@offres.compteChoixParcours:Compte et choix de votre parcours`,
    gratuit: true,
    premium: true,
  },
  {
    element: $localize`:@@offres.planCompletChaqueMatiere:Plan complet de chaque matière`,
    gratuit: true,
    premium: true,
  },
  {
    element: $localize`:@@offres.leconsContenus:Leçons (texte, schémas, vidéos, PDF)`,
    gratuit: $localize`:@@offres.premieresChaqueChapitre:Les premières de chaque chapitre`,
    premium: $localize`:@@offres.toutes:Toutes`,
  },
  {
    element: $localize`:@@offres.exercicesQuiz:Exercices et quiz`,
    gratuit: $localize`:@@offres.nombreLimiteChapitre:Un nombre limité par chapitre`,
    premium: $localize`:@@offres.tous:Tous`,
  },
  {
    element: $localize`:@@offres.noteChaqueQuiz:Votre note à chaque quiz`,
    gratuit: true,
    premium: true,
  },
  {
    element: $localize`:@@offres.corrigeDetailleChaqueQuestion:Corrigé détaillé de chaque question`,
    gratuit: false,
    premium: true,
  },
  {
    element: $localize`:@@offres.progressionConseilsRevision:Progression et conseils de révision`,
    gratuit: true,
    premium: true,
  },
  {
    element: $localize`:@@offres.statistiquesDetailleesActiviteEvolution:Statistiques détaillées (activité, évolution des notes)`,
    gratuit: false,
    premium: true,
  },
];
