<?php

namespace App\Models;

use Database\Factories\FiliereFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Filière d'un établissement du supérieur (domaine, mention, intitulé). */
#[Fillable(['etablissement_id', 'domaine', 'mention', 'libelle'])]
class Filiere extends Model
{
    /** @use HasFactory<FiliereFactory> */
    use HasFactory;

    protected $table = 'filieres';

    /** @return BelongsTo<Etablissement, $this> */
    public function etablissement(): BelongsTo
    {
        return $this->belongsTo(Etablissement::class);
    }
}
