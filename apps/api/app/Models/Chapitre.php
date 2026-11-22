<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Chapitre d'une matière à un niveau (ligne de programme). */
#[Fillable(['programme_id', 'titre', 'ordre', 'resume'])]
class Chapitre extends Model
{
    protected $table = 'chapitres';

    /** @return BelongsTo<Programme, $this> */
    public function programme(): BelongsTo
    {
        return $this->belongsTo(Programme::class);
    }

    /** @return HasMany<Lecon, $this> */
    public function lecons(): HasMany
    {
        return $this->hasMany(Lecon::class)->orderBy('ordre')->orderBy('id');
    }

    /** @return HasMany<Exercice, $this> */
    public function exercices(): HasMany
    {
        return $this->hasMany(Exercice::class)->orderBy('ordre')->orderBy('id');
    }
}
