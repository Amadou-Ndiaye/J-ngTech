<?php

namespace App\Http\Resources;

use App\Models\Etablissement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Etablissement */
class EtablissementResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'sigle' => $this->sigle,
            'categorie' => $this->categorie,
            'type' => $this->type,
            'ville' => $this->ville,
        ];
    }
}
