import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { IMAGES } from '../cours/cours';

import { lireErreursApi } from '../../core/api/erreurs-api';
import { AuthService } from '../../core/auth/auth.service';
import { libelleMaitrise, lienRecommandation } from '../apprentissage/apprentissage';
import {
  Catalogue as DonneesCatalogue,
  MatiereCatalogue,
  ProchaineLecon,
  intituleUe,
  resumerParcours,
} from './parcours';
import { ParcoursService } from './parcours.service';
import { CarteMonCours } from './carte-mon-cours';
import { CarteProgression } from './carte-progression';

/** Du cours ouvert le plus récemment au plus ancien. */
function parDateDeConsultation(a: MatiereCatalogue, b: MatiereCatalogue): number {
  return (b.derniere_consultation ?? '').localeCompare(a.derniere_consultation ?? '');
}

/**
 * « Mes cours » : le tableau de bord de l'apprenant après la connexion.
 * En-tête (initiale, parcours, statut), leçon à reprendre, cours récents,
 * recommandations, tous ses cours en cartes, puis les nouveaux cours.
 */
@Component({
  selector: 'app-catalogue',
  imports: [RouterLink, CarteMonCours, CarteProgression],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
})
export class Catalogue implements OnInit {
  private readonly service = inject(ParcoursService);
  private readonly auth = inject(AuthService);

  protected readonly catalogue = signal<DonneesCatalogue | null>(null);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly resumerParcours = resumerParcours;
  protected readonly libelleMaitrise = libelleMaitrise;
  protected readonly lienRecommandation = lienRecommandation;

  protected readonly prenom = computed(() => this.auth.utilisateur()?.prenom ?? null);
  /** Pastille de profil : l'initiale du prénom (aucune photo n'est stockée). */
  protected readonly initiale = computed(() => (this.prenom() ?? '?').charAt(0).toUpperCase());
  protected readonly premiumJusquAu = this.auth.premiumJusquAu;
  protected readonly image = computed(() => {
    const cycle = this.catalogue()?.parcours.niveau.cycle.code;
    return cycle ? IMAGES[cycle] : IMAGES.moyen;
  });

  /**
   * « Continuer mon apprentissage » : les 3 cours ouverts le plus récemment,
   * sans répéter celui de la leçon déjà proposée en haut de la page.
   */
  protected readonly recents = computed(() => {
    const proposee = this.catalogue()?.prochaine_lecon?.lecon_id;
    const ouverts = (this.catalogue()?.matieres ?? []).filter(
      (m) =>
        m.derniere_consultation !== null &&
        (proposee === undefined || m.suite?.lecon_id !== proposee),
    );
    // Tri d'une copie neuve (toSorted n'existe pas en ES2022, la cible du projet).
    // oxlint-disable-next-line unicorn/no-array-sort
    const tries = ouverts.sort(parDateDeConsultation);
    return tries.slice(0, 3);
  });

  /**
   * Supérieur : les modules regroupés par unité d'enseignement (UE), dans l'ordre des UE,
   * puis « Autres modules ». Vide si aucun module n'a d'UE : la grille reste simple.
   */
  protected readonly groupesUe = computed(() => {
    const matieres = this.catalogue()?.matieres ?? [];
    if (!matieres.some((m) => m.ue)) {
      return [];
    }

    const groupes = new Map<
      number,
      { titre: string; detail: string; matieres: MatiereCatalogue[]; ordre: number }
    >();
    const sansUe: MatiereCatalogue[] = [];
    for (const m of matieres) {
      if (!m.ue) {
        sansUe.push(m);
        continue;
      }
      const groupe = groupes.get(m.ue.id) ?? {
        titre: intituleUe(m.ue),
        detail: m.ue.credits ? `${m.ue.credits} crédits` : '',
        matieres: [],
        ordre: m.ue.ordre,
      };
      groupe.matieres.push(m);
      groupes.set(m.ue.id, groupe);
    }

    const liste = [...groupes.values()];
    // oxlint-disable-next-line unicorn/no-array-sort
    liste.sort((a, b) => a.ordre - b.ordre);
    if (sansUe.length > 0) {
      liste.push({
        titre: $localize`:@@catalogue.autresModules:Autres modules`,
        detail: '',
        matieres: sansUe,
        ordre: Infinity,
      });
    }
    return liste;
  });

  /** Cours qui ont reçu une leçon ces 30 derniers jours. */
  protected readonly nouveaux = computed(() =>
    (this.catalogue()?.matieres ?? []).filter((m) => m.nouveau && m.nombre_lecons > 0),
  );

  /** Date AAAA-MM-JJ → « 31/12/2026 ». */
  protected dateCourte(iso: string): string {
    const [annee, mois, jour] = iso.split('-');
    return `${jour}/${mois}/${annee}`;
  }

  /** Recommandations, sans répéter la leçon déjà proposée en haut de la page. */
  protected readonly recommandations = computed(() => {
    const cat = this.catalogue();
    if (!cat) {
      return [];
    }
    const proposee = cat.prochaine_lecon?.lecon_id;
    return cat.recommandations
      .filter((r) => !(r.type === 'reprendre_lecon' && r.lien.id === proposee))
      .slice(0, 5);
  });

  protected titreProchaine(type: ProchaineLecon['type']): string {
    return {
      commencer: $localize`:@@catalogue.bienCommencer:Pour bien commencer`,
      reprendre: $localize`:@@catalogue.reprendreOuVousEtiez:Reprendre où vous en étiez`,
      continuer: $localize`:@@catalogue.continuerProgression:Continuer votre progression`,
    }[type];
  }

  protected boutonProchaine(type: ProchaineLecon['type']): string {
    return {
      commencer: $localize`:@@catalogue.commencerCetteLecon:Commencer cette leçon`,
      reprendre: $localize`:@@catalogue.reprendreLecon:Reprendre la leçon`,
      continuer: $localize`:@@catalogue.leconSuivante:Leçon suivante`,
    }[type];
  }

  async ngOnInit(): Promise<void> {
    try {
      this.catalogue.set(await this.service.catalogue());
    } catch (erreur) {
      this.erreur.set(lireErreursApi(erreur).general);
    } finally {
      this.chargement.set(false);
    }
  }

  /** Petite précision sous le nom de la matière (série, filière, crédits). */
  protected precision(matiere: MatiereCatalogue): string {
    const cycle = this.catalogue()?.parcours.niveau.cycle.code;
    const morceaux: string[] = [];

    if (cycle === 'secondaire') {
      morceaux.push(
        matiere.serie
          ? `Série ${matiere.serie}`
          : $localize`:@@catalogue.toutesSeries:Toutes séries`,
      );
    }
    if (cycle === 'superieur') {
      morceaux.push(
        matiere.specifique_filiere
          ? $localize`:@@catalogue.propreFiliere:Propre à votre filière`
          : $localize`:@@catalogue.contenuGeneral:Contenu général`,
      );
    }
    if (matiere.credits) {
      morceaux.push(`${matiere.credits} crédits`);
    }
    return morceaux.join(' · ');
  }
}
