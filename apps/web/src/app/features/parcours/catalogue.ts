import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { lireErreursApi } from '../../core/api/erreurs-api';
import { libelleMaitrise, lienRecommandation } from '../apprentissage/apprentissage';
import { Catalogue as DonneesCatalogue, MatiereCatalogue, resumerParcours } from './parcours';
import { ParcoursService } from './parcours.service';

/** « Mes matières » : le catalogue adapté au parcours de l'apprenant. */
@Component({
  selector: 'app-catalogue',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalogue.html',
  styles: `
    .matieres {
      display: grid;
      gap: 0.75rem;
      padding: 0;
      list-style: none;
    }

    .matiere {
      padding: 1.25rem;
      background: #fff;
      border: 1px solid var(--jt-bordure);
      border-top: 4px solid var(--couleur-principale);
      border-radius: 1rem;
      box-shadow: var(--ombre-carte);
    }

    .matiere h3 {
      margin: 0;
      font-size: 1.125rem;
    }

    .recommandations {
      display: grid;
      gap: 0.5rem;
      padding-left: 1.25rem;
    }

    .recommandations .precision {
      display: block;
    }

    .precision {
      margin: 0.25rem 0 0;
      color: var(--couleur-texte-doux);
    }
  `,
})
export class Catalogue implements OnInit {
  private readonly service = inject(ParcoursService);

  protected readonly catalogue = signal<DonneesCatalogue | null>(null);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly resumerParcours = resumerParcours;
  protected readonly libelleMaitrise = libelleMaitrise;
  protected readonly lienRecommandation = lienRecommandation;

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
      morceaux.push(matiere.serie ? `Série ${matiere.serie}` : 'Toutes séries');
    }
    if (cycle === 'superieur') {
      morceaux.push(matiere.specifique_filiere ? 'Propre à votre filière' : 'Contenu général');
    }
    if (matiere.credits) {
      morceaux.push(`${matiere.credits} crédits`);
    }
    return morceaux.join(' · ');
  }
}
