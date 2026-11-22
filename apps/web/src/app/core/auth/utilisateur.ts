/** Utilisateur connecté, tel que renvoyé par l'API (`GET /api/moi`). */
export interface Utilisateur {
  id: number;
  prenom: string;
  nom: string;
  telephone: string;
  role: 'apprenant' | 'admin';
  est_mineur: boolean;
  /** Faux tant que l'apprenant n'a pas choisi son niveau (et sa série ou sa filière). */
  a_un_parcours: boolean;
}

/** Données envoyées à `POST /api/inscription`. */
export interface DonneesInscription {
  prenom: string;
  nom: string;
  telephone: string;
  password: string;
  password_confirmation: string;
  est_mineur: boolean;
  telephone_parent?: string;
  accord_parental?: boolean;
  cgu_acceptees: boolean;
}
