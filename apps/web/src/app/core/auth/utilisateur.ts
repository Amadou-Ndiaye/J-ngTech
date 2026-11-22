/** Utilisateur connecté, tel que renvoyé par l'API (`GET /api/moi`). */
export interface Utilisateur {
  id: number;
  prenom: string;
  nom: string;
  /** Téléphone ou e-mail : au moins l'un des deux (l'apprenant choisit à l'inscription). */
  telephone: string | null;
  email: string | null;
  role: 'apprenant' | 'admin';
  est_mineur: boolean;
  /** Faux tant que l'apprenant n'a pas choisi son niveau (et sa série ou sa filière). */
  a_un_parcours: boolean;
  /** Dernier jour de Premium (AAAA-MM-JJ), ou null sans abonnement actif. */
  premium_jusqu_au: string | null;
}

/** Données envoyées à `POST /api/inscription`. */
export interface DonneesInscription {
  prenom: string;
  nom: string;
  /** L'un OU l'autre, selon le choix de l'apprenant. */
  telephone?: string;
  email?: string;
  password: string;
  password_confirmation: string;
  est_mineur: boolean;
  telephone_parent?: string;
  accord_parental?: boolean;
  cgu_acceptees: boolean;
}
