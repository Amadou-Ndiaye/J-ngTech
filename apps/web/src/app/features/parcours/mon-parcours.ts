import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ErreursFormulaire, lireErreursApi } from '../../core/api/erreurs-api';
import { CodeCycle, ChoixParcours, Parcours, Referentiel, nomCourt } from './parcours';
import { ParcoursService } from './parcours.service';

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
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mon-parcours.html',
})
export class MonParcours implements OnInit {
  private readonly service = inject(ParcoursService);
  private readonly router = inject(Router);

  protected readonly HORS_LISTE = HORS_LISTE;
  protected readonly nomCourt = nomCourt;

  protected readonly formulaire = new FormGroup({
    cycle: new FormControl<CodeCycle | null>(null),
    niveau_id: new FormControl<number | null>(null),
    serie_id: new FormControl<number | null>(null),
    etablissement: new FormControl<ChoixListe>(null),
    filiere: new FormControl<ChoixListe>(null),
    semestre: new FormControl<number | null>(null),
  });

  private readonly valeurs = toSignal(this.formulaire.valueChanges, {
    initialValue: this.formulaire.getRawValue(),
  });

  protected readonly referentiel = signal<Referentiel | null>(null);
  protected readonly premiereFois = signal(true);
  protected readonly chargement = signal(true);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>(AUCUNE_ERREUR);

  protected readonly cycle = computed(() => this.valeurs().cycle ?? null);

  protected readonly niveaux = computed(
    () => this.referentiel()?.cycles.find((c) => c.code === this.cycle())?.niveaux ?? [],
  );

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
      const [referentiel, parcours] = await Promise.all([
        this.service.referentiel(),
        this.service.monParcours(),
      ]);
      this.referentiel.set(referentiel);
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
      niveau_id: null,
      serie_id: null,
      etablissement: null,
      filiere: null,
      semestre: null,
    });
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
      manquants['cycle'] = 'Choisissez votre cycle.';
      return manquants;
    }
    if (!v.niveau_id) {
      manquants['niveau_id'] = 'Choisissez votre niveau.';
    }
    if (v.cycle === 'secondaire' && !v.serie_id) {
      manquants['serie_id'] = 'Choisissez votre série.';
    }
    if (v.cycle === 'superieur') {
      if (v.etablissement === null) {
        manquants['etablissement'] = 'Choisissez votre établissement.';
      } else if (v.filiere === null) {
        manquants['filiere'] = 'Choisissez votre filière.';
      }
      if (!v.semestre) {
        manquants['semestre'] = 'Choisissez votre semestre.';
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
    };
  }

  private preRemplir(parcours: Parcours): void {
    const superieur = parcours.niveau.cycle.code === 'superieur';

    this.formulaire.setValue({
      cycle: parcours.niveau.cycle.code,
      niveau_id: parcours.niveau_id,
      serie_id: parcours.serie_id,
      etablissement: superieur ? (parcours.filiere?.etablissement_id ?? HORS_LISTE) : null,
      filiere: superieur ? (parcours.filiere_id ?? HORS_LISTE) : null,
      semestre: parcours.semestre,
    });
  }
}
