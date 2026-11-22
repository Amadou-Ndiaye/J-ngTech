<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Niveau d'études : 6e, Terminale, Licence 1… */
#[Fillable(['cycle_id', 'code', 'libelle', 'diplome', 'ordre', 'premier_semestre'])]
class Niveau extends Model
{
    protected $table = 'niveaux';

    /** @var array<string, string> */
    protected $casts = ['premier_semestre' => 'integer'];

    /** @return BelongsTo<Cycle, $this> */
    public function cycle(): BelongsTo
    {
        return $this->belongsTo(Cycle::class);
    }

    /** @return HasMany<Programme, $this> */
    public function programmes(): HasMany
    {
        return $this->hasMany(Programme::class);
    }

    public function estDuCycle(string $codeCycle): bool
    {
        return $this->cycle->code === $codeCycle;
    }

    /**
     * Les 2 semestres du niveau dans le supérieur (ex. L2 → [3, 4]).
     * Vide hors du supérieur.
     *
     * @return list<int>
     */
    public function semestres(): array
    {
        if ($this->premier_semestre === null) {
            return [];
        }

        return [$this->premier_semestre, $this->premier_semestre + 1];
    }
}
