import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { CONTACT } from '../../core/contact';
import { Competence, Competences } from './competences';
import { CYCLES, CoursPublic, pluriel } from './cours';
import { PARCOURS } from './parcours';

/** Réponse de `GET /api/cours/:id` : le plan du cours, sans contenu. */
interface FicheCoursApi extends CoursPublic {
  lecons_gratuites: number;
  lecons_gratuites_par_chapitre: number;
  competences: Competence[];
  plan: {
    titre: string;
    objectifs: string[];
    lecons: { titre: string; gratuit: boolean }[];
    exercices: { titre: string; gratuit: boolean }[];
  }[];
}

/**
 * Fiche publique d'un cours (/cours/:id) : présentation, programme en accordéon
 * (titres seulement, chacun marqué Gratuit ou Premium), questions fréquentes.
 */
@Component({
  selector: 'app-fiche-cours',
  imports: [RouterLink, Competences],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fiche-cours.html',
  styleUrl: './fiche-cours.scss',
})
export class FicheCours {
  /** Identifiant du cours, tiré de l'adresse. */
  readonly id = input.required<string>();

  protected readonly auth = inject(AuthService);
  protected readonly contact = CONTACT;

  protected readonly fiche = httpResource<{ data: FicheCoursApi }>(
    () => `/api/cours/${encodeURIComponent(this.id())}`,
  );

  protected readonly cours = computed(() =>
    this.fiche.hasValue() ? this.fiche.value().data : null,
  );

  /** Vrai si le cours n'existe pas (ou n'a aucune leçon publiée). */
  protected readonly introuvable = computed(() => {
    const erreur = this.fiche.error() as { status?: number } | undefined;
    return erreur?.status === 404;
  });

  protected readonly vue = computed(() => {
    const c = this.cours();
    if (!c) return null;
    const parcours = PARCOURS.find((p) => p.code === c.cycle);
    return {
      titre: c.matiere,
      niveau: c.serie ? `${c.niveau} ${c.serie}` : c.niveau,
      cycle: CYCLES.find((x) => x.code === c.cycle)?.nom ?? '',
      lienParcours: parcours ? `/${parcours.slug}` : '/cours',
      semestre: c.semestre ? `Semestre ${c.semestre}` : null,
      resume: [
        pluriel(c.chapitres, 'chapitre'),
        pluriel(c.lecons, 'leçon'),
        pluriel(c.exercices, 'exercice'),
      ].join(' · '),
      toutGratuit: c.lecons_gratuites >= c.lecons,
      gratuites: c.lecons_gratuites,
      lecons: c.lecons,
      limite: c.lecons_gratuites_par_chapitre,
      competences: c.competences,
      chapitres: c.plan.map((chapitre, i) => ({
        numero: String(i + 1).padStart(2, '0'),
        titre: chapitre.titre,
        objectifs: chapitre.objectifs,
        resume: [
          pluriel(chapitre.lecons.length, 'leçon'),
          pluriel(chapitre.exercices.length, 'exercice'),
        ].join(' · '),
        elements: [
          ...chapitre.lecons.map((l) => ({
            ...l,
            type: $localize`:@@ficheCours.lecon:Leçon`,
          })),
          ...chapitre.exercices.map((e) => ({
            ...e,
            type: $localize`:@@ficheCours.exercice:Exercice`,
          })),
        ],
      })),
    };
  });

  /** Bouton principal : inscription pour un visiteur, ses matières sinon. */
  protected readonly action = computed(() => {
    if (!this.auth.utilisateur())
      return {
        lien: '/inscription',
        texte: $localize`:@@ficheCours.commencerGratuitement:Commencer gratuitement`,
      };
    if (this.auth.estAdmin())
      return { lien: '/admin', texte: $localize`:@@ficheCours.monTableauBord:Mon tableau de bord` };
    return {
      lien: this.auth.pageDArrivee(),
      texte: $localize`:@@ficheCours.accederMesMatieres:Accéder à mes matières`,
    };
  });

  private readonly titre = inject(Title);

  constructor() {
    // Titre de l'onglet : « Mathématiques 3e – JàngTech ».
    effect(() => {
      const v = this.vue();
      if (v) this.titre.setTitle(`${v.titre} ${v.niveau} – JàngTech`);
    });
  }
}
