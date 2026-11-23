import { NgTemplateOutlet } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { CONTACT } from '../../core/contact';
import { AccueilBanniere } from './accueil-banniere';
import { AccueilCours } from './accueil-cours';
import { AccueilParcours } from './accueil-parcours';
import { AccueilTemoignages } from './accueil-temoignages';
import { CarteAbonnement } from '../premium/carte-abonnement';

type Couleur = 'vert' | 'bleu' | 'orange' | 'violet';

/** Réponse de `GET /api/chiffres`. */
interface ChiffresAccueil {
  niveaux: number;
  matieres: number;
  lecons: number;
  exercices: number;
}

function libelle(nombre: number, singulier: string, pluriel: string): string {
  return nombre > 1 ? pluriel : singulier;
}

/**
 * Page d'accueil.
 * Visiteur : présentation de JàngTech et invitation à créer un compte.
 * Apprenant connecté : accès direct à ses matières (ou au choix du parcours).
 */
@Component({
  selector: 'app-accueil',
  imports: [
    RouterLink,
    NgTemplateOutlet,
    AccueilBanniere,
    AccueilCours,
    AccueilParcours,
    AccueilTemoignages,
    CarteAbonnement,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss',
})
export class Accueil {
  protected readonly pointsGratuit = [
    'Toutes vos matières et le plan des chapitres',
    'Les premières leçons de chaque chapitre',
    'Des exercices pour vous entraîner',
    'Votre progression et des conseils de révision',
  ];

  protected readonly pointsPremium = [
    'Toutes les leçons, avec leurs vidéos et PDF',
    'Tous les exercices',
    'Le corrigé détaillé de chaque question',
    'Paiement par mobile money (Wave, Orange Money…)',
  ];

  protected readonly auth = inject(AuthService);
  protected readonly contact = CONTACT;

  /** Atouts de la plateforme ; `icone` est le tracé SVG (24 × 24). */
  protected readonly atouts: readonly {
    titre: string;
    texte: string;
    couleur: Couleur;
    icone: string;
  }[] = [
    {
      titre: 'Leçons claires',
      texte: 'Des cours courts et bien rangés, avec des formules faciles à lire.',
      couleur: 'vert',
      icone: 'M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z',
    },
    {
      titre: 'Quiz corrigés',
      texte: 'Votre note tout de suite, avec une explication pour chaque réponse.',
      couleur: 'bleu',
      icone: 'M9 11l2 2 4-4M5 4h14v16H5z',
    },
    {
      titre: 'Conseils de révision',
      texte: 'JàngTech vous dit quels chapitres revoir, et pourquoi.',
      couleur: 'orange',
      icone: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    },
    {
      titre: 'Sur votre téléphone',
      texte: 'Des pages légères, pensées pour les petits forfaits internet.',
      couleur: 'violet',
      icone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    },
  ];

  protected readonly etapes: readonly { titre: string; texte: string }[] = [
    {
      titre: 'Créez votre compte',
      texte: "Avec votre numéro de téléphone. Avant 18 ans, l'accord d'un parent est demandé.",
    },
    { titre: 'Choisissez votre parcours', texte: 'Votre classe, votre série ou votre filière.' },
    {
      titre: 'Apprenez et entraînez-vous',
      texte: 'Lisez les leçons, faites les quiz, voyez votre note.',
    },
    { titre: 'Suivez vos progrès', texte: 'Chaque chapitre affiche votre niveau de maîtrise.' },
  ];

  /** Vrais chiffres de la plateforme ; le bloc reste caché si l'API ne répond pas. */
  private readonly chiffres = httpResource<{ data: ChiffresAccueil }>(() => '/api/chiffres');

  protected readonly tuilesChiffres = computed(() => {
    const c = this.chiffres.hasValue() ? this.chiffres.value().data : null;
    if (!c) return [];
    return [
      { valeur: c.niveaux, libelle: libelle(c.niveaux, 'Niveau', 'Niveaux') },
      { valeur: c.matieres, libelle: libelle(c.matieres, 'Matière', 'Matières') },
      { valeur: c.lecons, libelle: libelle(c.lecons, 'Leçon', 'Leçons') },
      { valeur: c.exercices, libelle: libelle(c.exercices, 'Exercice', 'Exercices') },
    ];
  });

  /** Où mènent les boutons principaux, selon la situation de la personne. */
  protected readonly lienDepart = computed(() => {
    if (!this.auth.utilisateur()) return '/inscription';
    if (this.auth.estAdmin()) return '/admin';
    return this.auth.aUnParcours() ? '/catalogue' : '/mon-parcours';
  });

  protected readonly texteDepart = computed(() => {
    if (!this.auth.utilisateur()) return 'Commencer gratuitement';
    if (this.auth.estAdmin()) return 'Mon tableau de bord';
    return this.auth.aUnParcours() ? 'Voir mes matières' : 'Choisir mon parcours';
  });
}
