<?php

namespace App\Http\Resources;

use App\Models\Parcours;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Parcours */
class ParcoursResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'niveau_id' => $this->niveau_id,
            'serie_id' => $this->serie_id,
            'filiere_id' => $this->filiere_id,
            'semestre' => $this->semestre,
            'annee_scolaire' => $this->annee_scolaire,
            'niveau' => new NiveauResource($this->niveau->loadMissing('cycle')),
            'serie' => $this->serie ? new SerieResource($this->serie) : null,
            'filiere' => $this->filiere ? new FiliereResource($this->filiere->loadMissing('etablissement')) : null,
        ];
    }
}
