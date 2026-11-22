import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { CONTACT } from '../../core/contact';
import { CarteCours } from './carte-cours';
import { CoursPublic, versCarte } from './cours';
import { PARCOURS, Parcours } from './parcours';

/**
 * Page d'un parcours : /college, /lycee ou /universite.
 * Le parcours vient des données de la route (`data: { slug }`).
 * Les cours affichés sont les vrais cours publiés, rangés par classe.
 */
@Component({
  selector: 'app-page-parcours',
  imports: [RouterLink, CarteCours],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-parcours.html',
  styleUrl: './page-parcours.scss',
})
export class PageParcours {
  readonly slug = input.required<Parcours['slug']>();

  protected readonly auth = inject(AuthService);
  protected readonly contact = CONTACT;

  protected readonly parcours = computed(
    () => PARCOURS.find((p) => p.slug === this.slug()) ?? PARCOURS[0],
  );

  /** Les deux autres parcours, proposés en bas de page. */
  protected readonly autres = computed(() => PARCOURS.filter((p) => p.slug !== this.slug()));

  protected readonly catalogue = httpResource<{ data: CoursPublic[] }>(
    () => '/api/cours/catalogue',
  );

  /** Classes du parcours, chacune avec ses cours (dans l'ordre des classes). */
  private readonly classes = computed(() => {
    const p = this.parcours();
    const cours = (this.catalogue.hasValue() ? this.catalogue.value().data : []).filter(
      (c) => c.cycle === p.code,
    );
    return p.classes.map((classe) => ({
      classe,
      cartes: cours.filter((c) => c.niveau === classe).map(versCarte),
    }));
  });

  protected readonly classesAvecCours = computed(() =>
    this.classes().filter((c) => c.cartes.length > 0),
  );

  /** Ex. « 6e, 5e et 4e ». */
  protected readonly bientot = computed(() => {
    const noms = this.classes()
      .filter((c) => c.cartes.length === 0)
      .map((c) => c.classe);
    return noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)}` : noms[0];
  });

  protected readonly nombreCours = computed(() =>
    this.classesAvecCours().reduce((total, c) => total + c.cartes.length, 0),
  );

  /** Destination de « Voir le programme » (la fiche détaillée viendra à l'étape 5). */
  protected readonly lienCours = computed(() =>
    this.auth.utilisateur() ? this.auth.pageDArrivee() : '/inscription',
  );
}
