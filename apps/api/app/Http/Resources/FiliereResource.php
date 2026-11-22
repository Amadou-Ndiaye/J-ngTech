<?php

namespace App\Http\Resources;

use App\Models\Filiere;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Filiere */
class FiliereResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'etablissement_id' => $this->etablissement_id,
            'domaine' => $this->domaine,
            'mention' => $this->mention,
            'libelle' => $this->libelle,
            'etablissement' => new EtablissementResource($this->whenLoaded('etablissement')),
        ];
    }
}
