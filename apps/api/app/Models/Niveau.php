<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Niveau d'études : 6e, Terminale, Licence 1… */
#[Fillable(['cycle_id', 'code', 'libelle', 'ordre'])]
class Niveau extends Model
{
    protected $table = 'niveaux';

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
}
