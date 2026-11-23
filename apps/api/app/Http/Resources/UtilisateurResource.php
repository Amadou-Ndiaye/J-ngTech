<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Données d'un utilisateur renvoyées au front.
 * On choisit explicitement les champs : rien de sensible ne sort par accident.
 *
 * @mixin User
 */
class UtilisateurResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'prenom' => $this->prenom,
            'nom' => $this->nom,
            'telephone' => $this->telephone,
            'email' => $this->email,
            'role' => $this->role,
            'est_mineur' => $this->est_mineur,
            // Seulement pour un mineur : il peut le corriger dans « Mon compte ».
            'telephone_parent' => $this->est_mineur ? $this->telephone_parent : null,
            // Le front s'en sert pour envoyer l'apprenant définir son parcours.
            'a_un_parcours' => $this->parcours()->exists(),
            // Dernier jour de Premium (AAAA-MM-JJ), ou null.
            'premium_jusqu_au' => $this->premiumJusquAu(),
        ];
    }
}
