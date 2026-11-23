/**
 * Libellés d'accessibilité (aria-label) qui contiennent une partie variable.
 * Ils passent par $localize : un attribut interpolé marqué i18n ne serait pas posé
 * comme vrai attribut HTML dans tous les navigateurs.
 */
export const LIBELLES = {
  ouvrirPdf: (titre: string) =>
    $localize`:@@cartePdf.ouvrirNouvelOnglet:Ouvrir ${titre}:titre: (nouvel onglet)`,
  telechargerPdf: (titre: string) => $localize`:@@cartePdf.telecharger:Télécharger ${titre}:titre:`,
  voirProgramme: (matiere: string, niveau: string) =>
    $localize`:@@carteCours.voirProgramme:Voir le programme : ${matiere}:matiere:, ${niveau}:niveau:`,
  classesDuCycle: (cycle: string) => $localize`:@@carteCycle.classes:Classes : ${cycle}:cycle:`,
  decouvrirParcours: (cycle: string) =>
    $localize`:@@carteCycle.decouvrirParcours:Découvrir le parcours : ${cycle}:cycle:`,
  classesDuParcours: (cycle: string) =>
    $localize`:@@pageParcours.classesParcours:Classes du parcours ${cycle}:cycle:`,
  page: (numero: number) => $localize`:@@pagination.page:Page ${numero}:numero:`,
  avancement: (matiere: string) =>
    $localize`:@@commun.avancement:Avancement en ${matiere}:matiere:`,
  reprendre: (matiere: string, lecon: string) =>
    $localize`:@@carteProgression.reprendreLecon:Reprendre ${matiere}:matiere: : ${lecon}:lecon:`,
  retirerHistorique: (resume: string) =>
    $localize`:@@monParcours.retirerHistorique:Retirer de mon historique : ${resume}:resume:`,
};
