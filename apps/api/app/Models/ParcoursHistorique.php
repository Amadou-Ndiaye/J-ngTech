<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Un parcours passé de l'apprenant (archivé quand il change de parcours). */
#[Fillable(['user_id', 'niveau_id', 'serie_id', 'filiere_id', 'semestre', 'annee_scolaire', 'resume', 'du', 'au'])]
class ParcoursHistorique extends Model
{
    protected $table = 'parcours_historique';

    /** @var array<string, string> */
    protected $casts = ['du' => 'date', 'au' => 'date', 'semestre' => 'integer'];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
