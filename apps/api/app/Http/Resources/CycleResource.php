<?php

namespace App\Http\Resources;

use App\Models\Cycle;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Cycle */
class CycleResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'libelle' => $this->libelle,
            'niveaux' => NiveauResource::collection($this->whenLoaded('niveaux')),
        ];
    }
}
