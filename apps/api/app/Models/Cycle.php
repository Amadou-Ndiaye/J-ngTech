<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Cycle d'enseignement : moyen, secondaire ou supérieur (3 lignes fixes). */
#[Fillable(['code', 'libelle', 'ordre'])]
class Cycle extends Model
{
    public const MOYEN = 'moyen';

    public const SECONDAIRE = 'secondaire';

    public const SUPERIEUR = 'superieur';

    protected $table = 'cycles';

    /** @return HasMany<Niveau, $this> */
    public function niveaux(): HasMany
    {
        return $this->hasMany(Niveau::class)->orderBy('ordre');
    }
}
