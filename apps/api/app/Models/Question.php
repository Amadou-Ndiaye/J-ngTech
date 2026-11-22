<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Question à choix multiples ; bonne_reponse est le numéro du bon choix (à partir de 1). */
#[Fillable(['exercice_id', 'ordre', 'enonce', 'choix', 'bonne_reponse', 'explication'])]
class Question extends Model
{
    protected $table = 'questions';

    /** @var array<string, string> */
    protected $casts = ['choix' => 'array', 'bonne_reponse' => 'integer'];

    /** @return BelongsTo<Exercice, $this> */
    public function exercice(): BelongsTo
    {
        return $this->belongsTo(Exercice::class);
    }
}
