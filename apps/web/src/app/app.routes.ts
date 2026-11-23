import { Routes } from '@angular/router';

import { adminGuard, connecteGuard, parcoursGuard, visiteurGuard } from './core/auth/auth.guards';

// Chargement « paresseux » : le code d'une page n'est téléchargé que lorsqu'on la visite.
export const routes: Routes = [
  {
    path: '',
    title: $localize`:@@titre.accueil:JàngTech`,
    loadComponent: () => import('./features/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'cours',
    title: $localize`:@@titre.catalogueCours:Catalogue des cours – JàngTech`,
    loadComponent: () => import('./features/cours/catalogue-cours').then((m) => m.CatalogueCours),
  },
  {
    path: 'cours/:id',
    title: $localize`:@@titre.cours:Cours – JàngTech`,
    loadComponent: () => import('./features/cours/fiche-cours').then((m) => m.FicheCours),
  },
  {
    path: 'college',
    title: $localize`:@@titre.college:Collège – JàngTech`,
    data: { slug: 'college' },
    loadComponent: () => import('./features/cours/page-parcours').then((m) => m.PageParcours),
  },
  {
    path: 'lycee',
    title: $localize`:@@titre.lycee:Lycée – JàngTech`,
    data: { slug: 'lycee' },
    loadComponent: () => import('./features/cours/page-parcours').then((m) => m.PageParcours),
  },
  {
    path: 'universite',
    title: $localize`:@@titre.universite:Université – JàngTech`,
    data: { slug: 'universite' },
    loadComponent: () => import('./features/cours/page-parcours').then((m) => m.PageParcours),
  },
  {
    path: 'a-propos',
    title: $localize`:@@titre.aPropos:À propos – JàngTech`,
    loadComponent: () => import('./features/a-propos/a-propos').then((m) => m.APropos),
  },
  {
    path: 'inscription',
    title: $localize`:@@titre.inscription:Créer un compte – JàngTech`,
    canActivate: [visiteurGuard],
    loadComponent: () =>
      import('./features/auth/inscription/inscription').then((m) => m.Inscription),
  },
  {
    path: 'connexion',
    title: $localize`:@@titre.connexion:Se connecter – JàngTech`,
    canActivate: [visiteurGuard],
    loadComponent: () => import('./features/auth/connexion/connexion').then((m) => m.Connexion),
  },
  {
    path: 'mon-compte',
    title: $localize`:@@titre.monCompte:Mon compte – JàngTech`,
    canActivate: [connecteGuard],
    loadComponent: () => import('./features/compte/mon-compte').then((m) => m.MonCompte),
  },
  {
    path: 'mon-parcours',
    title: $localize`:@@titre.monParcours:Mon parcours – JàngTech`,
    canActivate: [connecteGuard],
    loadComponent: () => import('./features/parcours/mon-parcours').then((m) => m.MonParcours),
  },
  {
    path: 'catalogue',
    title: $localize`:@@titre.mesCours:Mes cours – JàngTech`,
    canActivate: [parcoursGuard],
    loadComponent: () => import('./features/parcours/catalogue').then((m) => m.Catalogue),
  },
  {
    path: 'matieres/:id',
    title: $localize`:@@titre.matiere:Matière – JàngTech`,
    canActivate: [parcoursGuard],
    loadComponent: () => import('./features/apprentissage/matiere').then((m) => m.Matiere),
  },
  {
    path: 'lecons/:id',
    title: $localize`:@@titre.lecon:Leçon – JàngTech`,
    canActivate: [parcoursGuard],
    loadComponent: () => import('./features/apprentissage/lecon').then((m) => m.Lecon),
  },
  {
    path: 'exercices/:id',
    title: $localize`:@@titre.exercice:Exercice – JàngTech`,
    canActivate: [parcoursGuard],
    loadComponent: () => import('./features/apprentissage/exercice').then((m) => m.Exercice),
  },
  {
    path: 'mes-statistiques',
    title: $localize`:@@titre.mesStatistiques:Mes statistiques – JàngTech`,
    canActivate: [parcoursGuard],
    loadComponent: () =>
      import('./features/statistiques/mes-statistiques').then((m) => m.MesStatistiquesPage),
  },
  {
    path: 'sujets/:id',
    title: $localize`:@@titre.sujet:Sujet d’examen – JàngTech`,
    canActivate: [parcoursGuard],
    loadComponent: () => import('./features/apprentissage/sujet').then((m) => m.Sujet),
  },
  {
    path: 'questions-frequentes',
    title: $localize`:@@titre.questionsFrequentes:Questions fréquentes – JàngTech`,
    loadComponent: () =>
      import('./features/faq/questions-frequentes').then((m) => m.QuestionsFrequentes),
  },
  {
    path: 'premium',
    title: $localize`:@@titre.premium:Gratuit et Premium – JàngTech`,
    // Page publique : un visiteur peut comparer les offres avant de créer son compte.
    loadComponent: () => import('./features/premium/premium').then((m) => m.Premium),
  },
  {
    path: 'conditions-utilisation',
    title: $localize`:@@titre.conditions:Conditions d'utilisation – JàngTech`,
    loadComponent: () =>
      import('./features/legal/conditions-utilisation').then((m) => m.ConditionsUtilisation),
  },
  {
    path: 'confidentialite',
    title: $localize`:@@titre.confidentialite:Politique de confidentialité – JàngTech`,
    loadComponent: () => import('./features/legal/confidentialite').then((m) => m.Confidentialite),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '**',
    title: $localize`:@@titre.introuvable:Page introuvable – JàngTech`,
    loadComponent: () => import('./features/introuvable/introuvable').then((m) => m.Introuvable),
  },
];
