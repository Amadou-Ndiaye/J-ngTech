import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { lireErreursApi } from '../../core/api/erreurs-api';
import { AuthService } from '../../core/auth/auth.service';
import { libelleMaitrise, lienRecommandation } from '../apprentissage/apprentissage';
import {
  Catalogue as DonneesCatalogue,
  MatiereCatalogue,
  ProchaineLecon,
  resumerParcours,
} from './parcours';
import { ParcoursService } from './parcours.service';

/**
 * « Mes cours » : l'espace de l'apprenant après la connexion.
 * Leçon à reprendre, recommandations, puis ses matières avec leur avancement.
 */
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

    .reprendre {
      margin-block: 1.5rem;
      padding: 1.25rem;
      background: var(--jt-vert-pale);
      border: 1px solid var(--jt-bordure);
      border-radius: 1rem;
    }

    .reprendre h2 {
      margin: 0;
      font-size: 1rem;
      color: var(--jt-vert-fonce);
    }

    .reprendre__lecon {
      margin: 0.5rem 0 0;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .reprendre .bouton {
      margin-top: 1rem;
    }

    .avancement {
      display: grid;
      gap: 0.25rem;
      margin-top: 0.75rem;
    }

    .avancement progress {
      inline-size: 100%;
      block-size: 0.6rem;
      accent-color: var(--jt-vert);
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
  private readonly auth = inject(AuthService);

  protected readonly catalogue = signal<DonneesCatalogue | null>(null);
  protected readonly chargement = signal(true);
  protected readonly erreur = signal<string | null>(null);
  protected readonly resumerParcours = resumerParcours;
  protected readonly libelleMaitrise = libelleMaitrise;
  protected readonly lienRecommandation = lienRecommandation;

  protected readonly prenom = computed(() => this.auth.utilisateur()?.prenom ?? null);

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
      commencer: 'Pour bien commencer',
      reprendre: 'Reprendre où vous en étiez',
      continuer: 'Continuer votre progression',
    }[type];
  }

  protected boutonProchaine(type: ProchaineLecon['type']): string {
    return {
      commencer: 'Commencer cette leçon',
      reprendre: 'Reprendre la leçon',
      continuer: 'Leçon suivante',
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
