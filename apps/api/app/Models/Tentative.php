<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Une tentative d'exercice par un apprenant, avec son score (0 à 100). */
#[Fillable(['user_id', 'exercice_id', 'score', 'bonnes', 'total', 'reponses'])]
class Tentative extends Model
{
    protected $table = 'tentatives';

    /** @var array<string, string> */
    protected $casts = ['reponses' => 'array', 'score' => 'integer'];

    /** @return BelongsTo<Exercice, $this> */
    public function exercice(): BelongsTo
    {
        return $this->belongsTo(Exercice::class);
    }
}
