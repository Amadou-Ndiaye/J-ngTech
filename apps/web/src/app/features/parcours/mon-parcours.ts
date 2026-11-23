import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NgTemplateOutlet } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ErreursFormulaire, lireErreursApi } from '../../core/api/erreurs-api';
import {
  CodeCycle,
  ChoixParcours,
  Parcours,
  CATEGORIES_ETABLISSEMENT,
  Niveau,
  ParcoursPasse,
  Referentiel,
  nomCourt,
} from './parcours';
import { ParcoursService } from './parcours.service';
import { LIBELLES } from '../../core/i18n/libelles';

/** Groupe des niveaux du supérieur sans diplôme renseigné. */
const SANS_DIPLOME = $localize`:@@monParcours.autresFormations:Autres formations`;

/** Valeur choisie quand l'établissement ou la filière n'est pas dans la liste. */
export const HORS_LISTE = 'hors-liste';
type ChoixListe = number | typeof HORS_LISTE | null;

const AUCUNE_ERREUR: ErreursFormulaire = { champs: {}, general: null };

/**
 * « Mon parcours » : l'apprenant choisit son cycle et son niveau, puis
 * sa série (lycée) ou son établissement, sa filière et son semestre (supérieur).
 */
@Component({
  selector: 'app-mon-parcours',
  imports: [ReactiveFormsModule, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mon-parcours.html',
  styles: `
    .historique {
      margin-top: 2.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--jt-bordure);
    }

    .historique ul {
      display: grid;
      gap: 0.5rem;
      margin: 1rem 0 0;
      padding: 0;
      list-style: none;
    }

    .historique li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1rem;
      padding: 0.75rem 1rem;
      background: var(--jt-vert-pale);
      border-radius: 0.75rem;
    }

    .historique li > span {
      display: grid;
      gap: 0.15rem;
    }

    .historique .aide {
      margin: 0;
    }

    .retirer {
      min-height: 2.75rem;
      padding: 0 0.25rem;
      font: inherit;
      font-size: 0.875rem;
      color: var(--jt-vert-fonce);
      text-decoration: underline;
      background: none;
      border: 0;
      cursor: pointer;
    }
  `,
})
export class MonParcours implements OnInit {
  protected readonly libelle = LIBELLES;
  private readonly service = inject(ParcoursService);
  private readonly router = inject(Router);

  protected readonly HORS_LISTE = HORS_LISTE;
  protected readonly nomCourt = nomCourt;

  protected readonly formulaire = new FormGroup({
    cycle: new FormControl<CodeCycle | null>(null),
    // Supérieur seulement : sert à filtrer les niveaux (non envoyé à l'API).
    diplome: new FormControl<string | null>(null),
    niveau_id: new FormControl<number | null>(null),
    serie_id: new FormControl<number | null>(null),
    etablissement: new FormControl<ChoixListe>(null),
    filiere: new FormControl<ChoixListe>(null),
    semestre: new FormControl<number | null>(null),
    annee_scolaire: new FormControl<string | null>(null),
  });

  private readonly valeurs = toSignal(this.formulaire.valueChanges, {
    initialValue: this.formulaire.getRawValue(),
  });

  protected readonly referentiel = signal<Referentiel | null>(null);
  protected readonly premiereFois = signal(true);
  protected readonly historique = signal<ParcoursPasse[]>([]);
  protected readonly chargement = signal(true);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>(AUCUNE_ERREUR);

  protected readonly cycle = computed(() => this.valeurs().cycle ?? null);

  /** Tous les niveaux du cycle choisi. */
  private readonly niveauxDuCycle = computed(
    () => this.referentiel()?.cycles.find((c) => c.code === this.cycle())?.niveaux ?? [],
  );

  /** Supérieur : les diplômes proposés (Licence, Master…), dans l'ordre des niveaux. */
  protected readonly diplomes = computed(() =>
    this.cycle() === 'superieur' ? [...new Set(this.niveauxDuCycle().map(diplomeDe))] : [],
  );

  /** Le choix du diplôme n'est demandé que s'il y en a plusieurs. */
  protected readonly choisirLeDiplome = computed(() => this.diplomes().length > 1);

  /** Niveaux proposés : ceux du cycle, et du diplôme choisi s'il y a lieu. */
  protected readonly niveaux = computed(() => {
    const niveaux = this.niveauxDuCycle();
    const diplome = this.valeurs().diplome;
    return this.choisirLeDiplome() ? niveaux.filter((n) => diplomeDe(n) === diplome) : niveaux;
  });

  /** Établissements regroupés par catégorie (université, école, institut). */
  protected readonly groupesEtablissements = computed(() => {
    const etablissements = this.referentiel()?.etablissements ?? [];
    return CATEGORIES_ETABLISSEMENT.map((c) => ({
      titre: c.titre,
      etablissements: etablissements.filter((e) => (e.categorie ?? 'universite') === c.code),
    })).filter((groupe) => groupe.etablissements.length > 0);
  });

  protected readonly semestres = computed(
    () => this.niveaux().find((n) => n.id === this.valeurs().niveau_id)?.semestres ?? [],
  );

  protected readonly filieres = computed(() => {
    const etablissement = this.valeurs().etablissement;
    return (this.referentiel()?.filieres ?? []).filter((f) => f.etablissement_id === etablissement);
  });

  protected readonly etablissementChoisi = computed(
    () => typeof this.valeurs().etablissement === 'number',
  );

  async ngOnInit(): Promise<void> {
    try {
      const [referentiel, parcours, historique] = await Promise.all([
        this.service.referentiel(),
        this.service.monParcours(),
        this.service.historique(),
      ]);
      this.referentiel.set(referentiel);
      this.historique.set(historique);
      this.formulaire.controls.annee_scolaire.setValue(referentiel.annee_courante);
      if (parcours) {
        this.premiereFois.set(false);
        this.preRemplir(parcours);
      }
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.chargement.set(false);
    }
  }

  /** Changer de cycle efface les choix qui dépendaient de l'ancien. */
  protected choisirCycle(): void {
    this.formulaire.patchValue({
      diplome: null,
      niveau_id: null,
      serie_id: null,
      etablissement: null,
      filiere: null,
      semestre: null,
    });
  }

  /** Changer de diplôme efface le niveau, qui en dépendait. */
  protected choisirDiplome(): void {
    this.formulaire.patchValue({ niveau_id: null, semestre: null });
  }

  protected choisirNiveau(): void {
    this.formulaire.controls.semestre.setValue(null);
  }

  protected choisirEtablissement(): void {
    // Établissement hors liste : la filière l'est forcément aussi.
    const horsListe = this.formulaire.controls.etablissement.value === HORS_LISTE;
    this.formulaire.controls.filiere.setValue(horsListe ? HORS_LISTE : null);
  }

  protected async enregistrer(): Promise<void> {
    const champsManquants = this.verifier();
    if (Object.keys(champsManquants).length > 0) {
      this.erreurs.set({ champs: champsManquants, general: null });
      return;
    }

    this.envoiEnCours.set(true);
    this.erreurs.set(AUCUNE_ERREUR);
    try {
      await this.service.enregistrer(this.choix());
      await this.router.navigate(['/catalogue']);
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  /** Retire un parcours passé (ex. choisi par erreur). */
  protected async retirer(passe: ParcoursPasse): Promise<void> {
    try {
      await this.service.retirerDeLHistorique(passe.id);
      this.historique.update((liste) => liste.filter((p) => p.id !== passe.id));
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    }
  }

  /** Date AAAA-MM-JJ → « 23/11/2026 ». */
  protected dateCourte(date: string): string {
    return date.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1');
  }

  protected messageErreur(champ: string): string | null {
    const erreurs = this.erreurs().champs;
    // L'API parle de « filiere_id », le formulaire de « filiere ».
    return erreurs[champ] ?? (champ === 'filiere' ? erreurs['filiere_id'] : null) ?? null;
  }

  /** Champs obligatoires selon le cycle choisi. */
  private verifier(): Record<string, string> {
    const v = this.formulaire.getRawValue();
    const manquants: Record<string, string> = {};

    if (!v.cycle) {
      manquants['cycle'] = $localize`:@@monParcours.choisissezCycle:Choisissez votre cycle.`;
      return manquants;
    }
    if (v.cycle === 'superieur' && this.choisirLeDiplome() && !v.diplome) {
      manquants['diplome'] = $localize`:@@monParcours.choisissezDiplome:Choisissez votre diplôme.`;
    }
    if (!v.niveau_id) {
      manquants['niveau_id'] =
        v.cycle === 'superieur'
          ? $localize`:@@monParcours.choisirNiveauEtudes:Choisissez votre niveau d'études.`
          : $localize`:@@monParcours.choisissezClasse:Choisissez votre classe.`;
    }
    if (v.cycle === 'secondaire' && !v.serie_id) {
      manquants['serie_id'] = $localize`:@@monParcours.choisissezSerie:Choisissez votre série.`;
    }
    if (v.cycle === 'superieur') {
      if (v.etablissement === null) {
        manquants['etablissement'] =
          $localize`:@@monParcours.choisissezEtablissement:Choisissez votre établissement.`;
      } else if (v.filiere === null) {
        manquants['filiere'] =
          $localize`:@@monParcours.choisissezFiliere:Choisissez votre filière.`;
      }
      if (!v.semestre) {
        manquants['semestre'] =
          $localize`:@@monParcours.choisissezSemestre:Choisissez votre semestre.`;
      }
    }
    return manquants;
  }

  private choix(): ChoixParcours {
    const v = this.formulaire.getRawValue();
    const superieur = v.cycle === 'superieur';

    return {
      niveau_id: v.niveau_id as number,
      serie_id: v.cycle === 'secondaire' ? v.serie_id : null,
      filiere_id: superieur && typeof v.filiere === 'number' ? v.filiere : null,
      semestre: superieur ? v.semestre : null,
      annee_scolaire: v.annee_scolaire ?? this.referentiel()?.annee_courante ?? '',
    };
  }

  private preRemplir(parcours: Parcours): void {
    const superieur = parcours.niveau.cycle.code === 'superieur';

    this.formulaire.setValue({
      cycle: parcours.niveau.cycle.code,
      diplome: superieur ? diplomeDe(parcours.niveau) : null,
      niveau_id: parcours.niveau_id,
      serie_id: parcours.serie_id,
      etablissement: superieur ? (parcours.filiere?.etablissement_id ?? HORS_LISTE) : null,
      filiere: superieur ? (parcours.filiere_id ?? HORS_LISTE) : null,
      semestre: parcours.semestre,
      annee_scolaire: parcours.annee_scolaire ?? this.referentiel()?.annee_courante ?? null,
    });
  }
}

function diplomeDe(niveau: Niveau): string {
  return niveau.diplome || SANS_DIPLOME;
}
