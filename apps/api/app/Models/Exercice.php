<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Exercice : un quiz de questions à choix multiples, corrigé automatiquement. */
#[Fillable(['chapitre_id', 'titre', 'ordre', 'statut', 'source', 'premium', 'publie'])]
class Exercice extends Model
{
    protected $table = 'exercices';

    /** @var array<string, string> */
    protected $casts = ['premium' => 'boolean', 'publie' => 'boolean'];

    /** @return BelongsTo<Chapitre, $this> */
    public function chapitre(): BelongsTo
    {
        return $this->belongsTo(Chapitre::class);
    }

    /** @return HasMany<Question, $this> */
    public function questions(): HasMany
    {
        return $this->hasMany(Question::class)->orderBy('ordre')->orderBy('id');
    }

    /** @return HasMany<Tentative, $this> */
    public function tentatives(): HasMany
    {
        return $this->hasMany(Tentative::class);
    }
}
