import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { CsrfService } from '../api/csrf.service';
import {
  ChangementMotDePasse,
  DonneesInscription,
  MesInformations,
  Utilisateur,
} from './utilisateur';

interface ReponseUtilisateur {
  data: Utilisateur;
}

/**
 * Gère la session de l'apprenant.
 *
 * La session repose sur un cookie sécurisé posé par Laravel (Sanctum) :
 * Angular ne voit jamais de jeton secret. Avant chaque action qui modifie
 * des données, on récupère un cookie « XSRF-TOKEN » qu'Angular renvoie
 * automatiquement dans l'en-tête X-XSRF-TOKEN (protection contre le CSRF).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly csrf = inject(CsrfService);

  private readonly utilisateurCourant = signal<Utilisateur | null>(null);

  /** L'utilisateur connecté, ou null pour un visiteur. */
  readonly utilisateur = this.utilisateurCourant.asReadonly();
  readonly estConnecte = computed(() => this.utilisateurCourant() !== null);
  readonly estAdmin = computed(() => this.utilisateurCourant()?.role === 'admin');
  readonly premiumJusquAu = computed(() => this.utilisateurCourant()?.premium_jusqu_au ?? null);
  readonly aUnParcours = computed(() => this.utilisateurCourant()?.a_un_parcours === true);
  /** Page d'arrivée après connexion : tableau de bord pour l'admin, matières pour l'apprenant. */
  readonly pageDArrivee = computed(() => (this.estAdmin() ? '/admin' : '/catalogue'));

  /** Au démarrage de l'application : l'apprenant a-t-il déjà une session ouverte ? */
  async chargerUtilisateur(): Promise<void> {
    try {
      const reponse = await firstValueFrom(this.http.get<ReponseUtilisateur>('/api/moi'));
      this.utilisateurCourant.set(reponse.data);
    } catch {
      // 401 (non connecté) ou API injoignable : on reste visiteur.
      this.utilisateurCourant.set(null);
    }
  }

  async inscrire(donnees: DonneesInscription): Promise<void> {
    await this.preparerProtectionCsrf();
    const reponse = await firstValueFrom(
      this.http.post<ReponseUtilisateur>('/api/inscription', donnees),
    );
    this.utilisateurCourant.set(reponse.data);
  }

  /** `identifiant` : numéro de téléphone ou adresse e-mail. */
  /**
   * resterConnecte : la session survit à la fermeture du navigateur et aux longues pauses
   * (cookie « se souvenir de moi »). À décocher sur un téléphone partagé.
   */
  async connecter(identifiant: string, password: string, resterConnecte = true): Promise<void> {
    await this.preparerProtectionCsrf();
    const reponse = await firstValueFrom(
      this.http.post<ReponseUtilisateur>('/api/connexion', {
        identifiant,
        password,
        rester_connecte: resterConnecte,
      }),
    );
    this.utilisateurCourant.set(reponse.data);
  }

  async deconnecter(): Promise<void> {
    await this.preparerProtectionCsrf();
    await firstValueFrom(this.http.post('/api/deconnexion', {}));
    this.utilisateurCourant.set(null);
  }

  /** Corrige prénom, nom, téléphone, e-mail (et numéro du parent pour un mineur). */
  async modifierInformations(donnees: MesInformations): Promise<void> {
    await this.preparerProtectionCsrf();
    const reponse = await firstValueFrom(this.http.put<ReponseUtilisateur>('/api/moi', donnees));
    this.utilisateurCourant.set(reponse.data);
  }

  /** Les autres appareils sont déconnectés ; celui-ci reste connecté. */
  async changerMotDePasse(donnees: ChangementMotDePasse): Promise<void> {
    await this.preparerProtectionCsrf();
    await firstValueFrom(this.http.put('/api/moi/mot-de-passe', donnees));
  }

  async supprimerCompte(password: string): Promise<void> {
    await this.preparerProtectionCsrf();
    await firstValueFrom(this.http.delete('/api/moi', { body: { password } }));
    this.utilisateurCourant.set(null);
  }

  /** Appelé quand l'apprenant vient d'enregistrer son parcours. */
  marquerParcoursDefini(): void {
    this.utilisateurCourant.update((u) => (u ? { ...u, a_un_parcours: true } : u));
  }

  private preparerProtectionCsrf(): Promise<void> {
    return this.csrf.preparer();
  }
}
