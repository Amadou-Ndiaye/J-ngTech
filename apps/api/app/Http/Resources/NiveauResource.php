<?php

namespace App\Http\Resources;

use App\Models\Niveau;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Niveau */
class NiveauResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'cycle_id' => $this->cycle_id,
            'code' => $this->code,
            'libelle' => $this->libelle,
            'ordre' => $this->ordre,
            'premier_semestre' => $this->premier_semestre,
            'semestres' => $this->semestres(),
            'cycle' => $this->whenLoaded('cycle', fn () => [
                'id' => $this->cycle->id,
                'code' => $this->cycle->code,
                'libelle' => $this->cycle->libelle,
            ]),
        ];
    }
}
