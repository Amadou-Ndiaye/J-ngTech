<?php

namespace App\Http\Resources;

use App\Models\Programme;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Programme */
class ProgrammeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'matiere_id' => $this->matiere_id,
            'niveau_id' => $this->niveau_id,
            'serie_id' => $this->serie_id,
            'filiere_id' => $this->filiere_id,
            'unite_enseignement_id' => $this->unite_enseignement_id,
            'semestre' => $this->semestre,
            'credits' => $this->credits,
            'matiere' => new MatiereResource($this->whenLoaded('matiere')),
            'niveau' => new NiveauResource($this->whenLoaded('niveau')),
            // Série et filière sont facultatives : null si absentes.
            'serie' => $this->whenLoaded('serie', fn () => $this->serie ? new SerieResource($this->serie) : null),
            'filiere' => $this->whenLoaded('filiere', fn () => $this->filiere ? new FiliereResource($this->filiere) : null),
            'unite_enseignement' => $this->whenLoaded(
                'uniteEnseignement',
                fn () => $this->uniteEnseignement?->intitule(),
            ),
        ];
    }
}
