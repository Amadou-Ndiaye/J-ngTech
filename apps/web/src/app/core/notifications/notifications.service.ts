import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CsrfService } from '../api/csrf.service';

export type GenreNotification = 'premium_active' | 'premium_expire' | 'nouvelles_lecons';

/** Notification interne, telle que renvoyée par `GET /api/moi/notifications`. */
export interface NotificationInterne {
  id: string;
  genre: GenreNotification;
  titre: string;
  message: string;
  /** Chemin du site à ouvrir, ex. « /premium ». */
  lien: string | null;
  lue: boolean;
  /** Date ISO de création. */
  date: string;
}

interface Reponse {
  data: NotificationInterne[];
  non_lues: number;
}

/** Notifications de l'utilisateur connecté (cloche de l'en-tête). */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly csrf = inject(CsrfService);

  private readonly listeCourante = signal<NotificationInterne[]>([]);
  private readonly nonLuesCourant = signal(0);
  private readonly etatCourant = signal<'attente' | 'chargement' | 'pret' | 'erreur'>('attente');

  readonly liste = this.listeCourante.asReadonly();
  readonly nonLues = this.nonLuesCourant.asReadonly();
  readonly etat = this.etatCourant.asReadonly();

  /**
   * Augmente à chaque action de l'élève (lu, tout lire, déconnexion) : une réponse
   * demandée avant cette action est périmée et ne doit pas l'annuler à l'écran.
   */
  private version = 0;

  async charger(): Promise<void> {
    if (this.etatCourant() !== 'pret') {
      this.etatCourant.set('chargement');
    }
    const versionDemandee = this.version;
    try {
      const reponse = await firstValueFrom(this.http.get<Reponse>('/api/moi/notifications'));
      if (versionDemandee !== this.version) {
        return;
      }
      this.listeCourante.set(reponse.data);
      this.nonLuesCourant.set(reponse.non_lues);
      this.etatCourant.set('pret');
    } catch {
      if (versionDemandee === this.version) {
        this.etatCourant.set('erreur');
      }
    }
  }

  async marquerLue(notification: NotificationInterne): Promise<void> {
    if (notification.lue) {
      return;
    }
    // Affichage immédiat, l'API suit.
    this.version++;
    this.listeCourante.update((liste) =>
      liste.map((n) => (n.id === notification.id ? { ...n, lue: true } : n)),
    );
    this.nonLuesCourant.update((n) => Math.max(0, n - 1));
    await this.envoyer(`/api/moi/notifications/${notification.id}/lue`);
  }

  async toutLire(): Promise<void> {
    this.version++;
    this.listeCourante.update((liste) => liste.map((n) => ({ ...n, lue: true })));
    this.nonLuesCourant.set(0);
    await this.envoyer('/api/moi/notifications/tout-lire');
  }

  /** En cas d'échec, on recharge l'état réel depuis l'API. */
  private async envoyer(url: string): Promise<void> {
    try {
      await this.csrf.preparer();
      await firstValueFrom(this.http.post(url, {}));
    } catch {
      await this.charger();
    }
  }

  /** À la déconnexion : rien ne doit rester affiché pour le compte suivant. */
  vider(): void {
    this.version++;
    this.listeCourante.set([]);
    this.nonLuesCourant.set(0);
    this.etatCourant.set('attente');
  }
}
