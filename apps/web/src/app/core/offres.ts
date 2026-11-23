/**
 * Offres Gratuit et Premium (cahier des charges, section 7).
 *
 * PRIX : pas encore fixés par le porteur de projet. Tant qu'un prix vaut null,
 * le site affiche « Prix bientôt disponible ». Pour l'afficher, remplacer null
 * par le montant en FCFA, par exemple : mensuelle: 2000.
 */
export const TARIFS: Record<Formule, number | null> = {
  mensuelle: null,
  annuelle: null,
};

export type Formule = 'mensuelle' | 'annuelle';

/** Prix lisible : « 2 000 FCFA / mois », ou « Prix bientôt disponible ». */
export function libellePrix(formule: Formule): string {
  const prix = TARIFS[formule];
  if (prix === null) {
    return $localize`:@@offres.prixBientotDisponible:Prix bientôt disponible`;
  }
  const montant = prix.toLocaleString('fr-FR').replace(/\s/g, ' ');
  return `${montant} FCFA / ${formule === 'mensuelle' ? 'mois' : 'an'}`;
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
