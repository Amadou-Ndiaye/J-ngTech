import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  viewChildren,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { ErreursFormulaire, lireErreursApi } from '../../../core/api/erreurs-api';
import { AdminApiService } from './admin-api.service';
import { ChampAdmin, ConfigRessource, ElementAdmin, OptionChoix } from './ressource';

const AUCUNE_ERREUR: ErreursFormulaire = { champs: {}, general: null };

function valeurParDefaut(champ: ChampAdmin): unknown {
  return champ.type === 'case' ? false : null;
}

function valeursParDefaut(champs: ChampAdmin[]): Record<string, unknown> {
  return Object.fromEntries(champs.map((champ) => [champ.cle, valeurParDefaut(champ)]));
}

/**
 * Page d'administration générique : un tableau des éléments existants
 * et un formulaire pour en ajouter ou en modifier un.
 * Tout ce qui change d'une page à l'autre est décrit dans la configuration.
 */
@Component({
  selector: 'app-page-ressource',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-ressource.html',
  styleUrl: './page-ressource.scss',
})
export class PageRessource implements OnInit {
  /** Fournie par la route (données de la route liées aux entrées du composant). */
  readonly config = input.required<ConfigRessource>();

  private readonly api = inject(AdminApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly titreFormulaire = viewChild<ElementRef<HTMLElement>>('titreFormulaire');
  private readonly champsFichier = viewChildren<ElementRef<HTMLInputElement>>('champFichier');

  protected readonly formulaire = new FormGroup<Record<string, FormControl<unknown>>>({});

  protected readonly elements = signal<ElementAdmin[]>([]);
  protected readonly options = signal<Record<string, OptionChoix[]>>({});
  protected readonly chargement = signal(true);
  protected readonly enEdition = signal<ElementAdmin | null>(null);
  protected readonly envoiEnCours = signal(false);
  protected readonly erreurs = signal<ErreursFormulaire>(AUCUNE_ERREUR);
  protected readonly erreurListe = signal<string | null>(null);
  protected readonly messageSucces = signal<string | null>(null);

  /** Valeurs du formulaire sous forme de signal, pour recalculer les champs visibles. */
  private readonly valeurs = signal<Record<string, unknown>>({});

  protected readonly champsVisibles = computed(() =>
    this.config().champs.filter(
      (champ) => !champ.visibleSi || champ.visibleSi(this.valeurs(), this.options()),
    ),
  );

  ngOnInit(): void {
    for (const champ of this.config().champs) {
      this.formulaire.addControl(
        champ.cle,
        new FormControl<unknown>(
          valeurParDefaut(champ),
          champ.obligatoire && champ.type !== 'case' && champ.type !== 'fichier'
            ? Validators.required
            : null,
        ),
      );
    }

    this.formulaire.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.valeurs.set(this.formulaire.getRawValue()));

    void this.chargerTout();
  }

  protected modifier(element: ElementAdmin): void {
    this.reinitialiserMessages();
    this.enEdition.set(element);
    this.formulaire.reset(valeursParDefaut(this.config().champs));
    for (const champ of this.config().champs) {
      // Un fichier n'est jamais pré-rempli : laisser vide garde le fichier actuel.
      if (champ.type !== 'fichier') {
        this.formulaire.controls[champ.cle].setValue(element[champ.cle] ?? null);
      }
    }
    this.viderChampsFichier();
    this.titreFormulaire()?.nativeElement.focus();
  }

  protected annuler(): void {
    this.enEdition.set(null);
    this.formulaire.reset(valeursParDefaut(this.config().champs));
    this.viderChampsFichier();
    this.erreurs.set(AUCUNE_ERREUR);
  }

  /** Fichier choisi dans un champ « fichier ». */
  protected choisirFichier(champ: ChampAdmin, evenement: Event): void {
    const fichier = (evenement.target as HTMLInputElement).files?.[0] ?? null;
    this.formulaire.controls[champ.cle].setValue(fichier);
  }

  /** Un fichier est exigé à l'ajout (pas à la modification) quand le champ est obligatoire. */
  private fichierManquant(): boolean {
    if (this.enEdition()) {
      return false;
    }
    const manquants = this.champsVisibles().filter(
      (champ) =>
        champ.type === 'fichier' && champ.obligatoire && !this.formulaire.controls[champ.cle].value,
    );
    if (manquants.length === 0) {
      return false;
    }
    this.erreurs.set({
      champs: Object.fromEntries(manquants.map((champ) => [champ.cle, 'Choisissez un fichier.'])),
      general: null,
    });
    return true;
  }

  private viderChampsFichier(): void {
    for (const champ of this.champsFichier()) {
      champ.nativeElement.value = '';
    }
  }

  protected async enregistrer(): Promise<void> {
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }
    if (this.fichierManquant()) {
      return;
    }

    const config = this.config();
    const enEdition = this.enEdition();
    this.envoiEnCours.set(true);
    this.reinitialiserMessages();

    try {
      if (enEdition) {
        await this.api.modifier(config.endpoint, enEdition.id, this.donneesAEnvoyer());
        this.messageSucces.set(`Modification enregistrée.`);
      } else {
        await this.api.creer(config.endpoint, this.donneesAEnvoyer());
        this.messageSucces.set(`Ajout enregistré.`);
      }
      this.annuler();
      await this.chargerElements();
    } catch (erreur) {
      this.erreurs.set(lireErreursApi(erreur));
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  protected async supprimer(element: ElementAdmin): Promise<void> {
    const config = this.config();
    if (!confirm(`Supprimer ${config.singulier} « ${config.nomElement(element)} » ?`)) {
      return;
    }

    this.reinitialiserMessages();
    try {
      await this.api.supprimer(config.endpoint, element.id);
      if (this.enEdition()?.id === element.id) {
        this.annuler();
      }
      this.messageSucces.set('Suppression effectuée.');
      await this.chargerElements();
    } catch (erreur) {
      this.erreurListe.set(lireErreursApi(erreur).general);
    }
  }

  /** Choix chargés pour une liste déroulante (vide tant que rien n'est chargé). */
  protected optionsDe(champ: ChampAdmin): OptionChoix[] {
    return this.options()[champ.cle] ?? [];
  }

  protected messageErreur(champ: ChampAdmin): string | null {
    const controle = this.formulaire.controls[champ.cle];
    if (controle?.invalid && controle.touched) {
      return 'Ce champ est obligatoire.';
    }
    return this.erreurs().champs[champ.cle] ?? null;
  }

  private async chargerTout(): Promise<void> {
    this.chargement.set(true);
    try {
      await Promise.all([this.chargerElements(), this.chargerOptions()]);
    } catch (erreur) {
      this.erreurListe.set(lireErreursApi(erreur).general);
    } finally {
      this.chargement.set(false);
    }
  }

  private async chargerElements(): Promise<void> {
    this.elements.set(await this.api.lister(this.config().endpoint));
  }

  /** Charge les choix des listes déroulantes (ex. la liste des niveaux). */
  private async chargerOptions(): Promise<void> {
    const options: Record<string, OptionChoix[]> = {};

    await Promise.all(
      this.config().champs.map(async (champ) => {
        const source = champ.options;
        if (!source) {
          return;
        }
        if ('statique' in source) {
          options[champ.cle] = source.statique;
          return;
        }
        const elements = await this.api.lister(source.endpoint);
        options[champ.cle] = elements.map((element) => ({
          valeur: element.id,
          libelle: source.libelle(element),
          donnees: element,
        }));
      }),
    );

    this.options.set(options);
  }

  /** Valeurs à envoyer : champs masqués et champs vides envoyés à null. */
  private donneesAEnvoyer(): Record<string, unknown> {
    const visibles = new Set(this.champsVisibles().map((champ) => champ.cle));
    const valeurs = this.formulaire.getRawValue();
    const donnees: Record<string, unknown> = {};

    for (const champ of this.config().champs) {
      const valeur = valeurs[champ.cle];
      const estVide = valeur === '' || valeur === undefined;
      donnees[champ.cle] = visibles.has(champ.cle) && !estVide ? valeur : null;
    }
    return donnees;
  }

  private reinitialiserMessages(): void {
    this.erreurs.set(AUCUNE_ERREUR);
    this.erreurListe.set(null);
    this.messageSucces.set(null);
  }
}
