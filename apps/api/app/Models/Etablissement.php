<?php

namespace App\Models;

use Database\Factories\EtablissementFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Établissement d'enseignement supérieur, public ou privé. */
#[Fillable(['nom', 'sigle', 'type', 'ville'])]
class Etablissement extends Model
{
    /** @use HasFactory<EtablissementFactory> */
    use HasFactory;

    public const TYPES = ['public', 'prive'];

    protected $table = 'etablissements';

    /** @return HasMany<Filiere, $this> */
    public function filieres(): HasMany
    {
        return $this->hasMany(Filiere::class);
    }
}
