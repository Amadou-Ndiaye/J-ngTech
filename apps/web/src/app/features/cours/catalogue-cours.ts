import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { CONTACT } from '../../core/contact';
import { CarteCours } from './carte-cours';
import { CYCLES, CoursPublic, versCarte } from './cours';
import { Pagination } from './pagination';

const COURS_PAR_PAGE = 9;

/** Minuscules et sans accents, pour que « mathematiques » trouve « Mathématiques ». */
function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * Catalogue public des cours (/cours), ouvert aux visiteurs.
 *
 * Tous les filtres sont dans l'adresse (?cycle=…&matiere=…&acces=premium&q=…&page=…) :
 * on peut partager une recherche, et le bouton « retour » fonctionne.
 */
@Component({
  selector: 'app-catalogue-cours',
  imports: [RouterLink, ReactiveFormsModule, CarteCours, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalogue-cours.html',
  styleUrl: './catalogue-cours.scss',
})
export class CatalogueCours {
  // Paramètres de l'adresse (liés automatiquement par le routeur).
  readonly cycle = input<string>();
  readonly matiere = input<string>();
  readonly acces = input<string>();
  readonly q = input<string>();
  readonly page = input<string>();

  protected readonly auth = inject(AuthService);
  protected readonly contact = CONTACT;
  protected readonly cycles = CYCLES;
  protected readonly recherche = new FormControl('', { nonNullable: true });

  private readonly router = inject(Router);
  protected readonly catalogue = httpResource<{ data: CoursPublic[] }>(
    () => '/api/cours/catalogue',
  );

  private readonly tous = computed(() =>
    this.catalogue.hasValue() ? this.catalogue.value().data : [],
  );

  protected readonly total = computed(() => this.tous().length);

  protected readonly cycleActif = computed(
    () => CYCLES.find((c) => c.code === this.cycle())?.code ?? null,
  );

  private readonly duCycle = computed(() => {
    const cycle = this.cycleActif();
    return cycle ? this.tous().filter((c) => c.cycle === cycle) : this.tous();
  });

  /** Matières proposées en filtre : celles du cycle choisi. */
  protected readonly matieres = computed(() => {
    const liste = [...new Set(this.duCycle().map((c) => c.matiere))];
    // Tri d'une copie neuve (toSorted n'existe pas en ES2022, la cible du projet).
    // oxlint-disable-next-line unicorn/no-array-sort
    return liste.sort((a, b) => a.localeCompare(b, 'fr'));
  });

  protected readonly matiereActive = computed(() => {
    const m = this.matiere();
    return m && this.matieres().includes(m) ? m : null;
  });

  /** Cours qui passent le cycle, la matière et la recherche (avant l'onglet d'accès). */
  private readonly filtres = computed(() => {
    const matiere = this.matiereActive();
    const mots = normaliser(this.q() ?? '')
      .split(/\s+/)
      .filter(Boolean);
    return this.duCycle().filter((c) => {
      if (matiere && c.matiere !== matiere) return false;
      const texte = normaliser(
        [c.matiere, c.niveau, c.serie ?? '', CYCLES.find((x) => x.code === c.cycle)?.nom].join(' '),
      );
      return mots.every((mot) => texte.includes(mot));
    });
  });

  private readonly avecPremium = computed(() =>
    this.filtres().filter((c) => (c.lecons_gratuites ?? c.lecons) < c.lecons),
  );

  protected readonly premiumSeulement = computed(() => this.acces() === 'premium');

  protected readonly compteurs = computed(() => ({
    tous: this.filtres().length,
    premium: this.avecPremium().length,
  }));

  private readonly resultats = computed(() =>
    this.premiumSeulement() ? this.avecPremium() : this.filtres(),
  );

  protected readonly pages = computed(() =>
    Math.max(1, Math.ceil(this.resultats().length / COURS_PAR_PAGE)),
  );

  protected readonly pageActive = computed(() => {
    const n = Number.parseInt(this.page() ?? '1', 10);
    return Number.isNaN(n) ? 1 : Math.min(Math.max(n, 1), this.pages());
  });

  protected readonly cartes = computed(() => {
    const debut = (this.pageActive() - 1) * COURS_PAR_PAGE;
    return this.resultats()
      .slice(debut, debut + COURS_PAR_PAGE)
      .map(versCarte);
  });

  /** Ex. « Cours 1 à 9 sur 23 ». */
  protected readonly resume = computed(() => {
    const n = this.resultats().length;
    if (n === 0) return 'Aucun cours';
    const debut = (this.pageActive() - 1) * COURS_PAR_PAGE + 1;
    const fin = Math.min(debut + COURS_PAR_PAGE - 1, n);
    return `Cours ${debut} à ${fin} sur ${n}`;
  });

  protected readonly filtreActif = computed(
    () => !!(this.cycleActif() || this.matiereActive() || this.q() || this.premiumSeulement()),
  );

  /** Destination de « Voir le programme » (la fiche détaillée viendra à l'étape 5). */
  protected readonly lienCours = computed(() =>
    this.auth.utilisateur() ? this.auth.pageDArrivee() : '/inscription',
  );

  constructor() {
    // L'adresse est la référence : le champ de recherche la suit (retour arrière, lien partagé).
    effect(() => {
      const valeur = this.q() ?? '';
      if (this.recherche.value !== valeur) {
        this.recherche.setValue(valeur, { emitEvent: false });
      }
    });

    // Chaque frappe (après une courte pause) met à jour l'adresse, sans empiler l'historique.
    this.recherche.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((valeur) =>
        this.router.navigate(['/cours'], {
          queryParams: { q: valeur.trim() || null, page: null },
          queryParamsHandling: 'merge',
          fragment: 'resultats',
          replaceUrl: true,
        }),
      );
  }
}
