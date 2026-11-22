<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Leçon : texte (avec formules KaTeX entre $…$).
 * Son statut dit honnêtement d'où vient le contenu : démonstration, en relecture ou validé.
 */
#[Fillable(['chapitre_id', 'titre', 'ordre', 'contenu', 'statut', 'source', 'premium', 'publie'])]
class Lecon extends Model
{
    public const STATUTS = ['demonstration', 'relecture', 'valide'];

    protected $table = 'lecons';

    /** @var array<string, string> */
    protected $casts = ['premium' => 'boolean', 'publie' => 'boolean'];

    /** @return BelongsTo<Chapitre, $this> */
    public function chapitre(): BelongsTo
    {
        return $this->belongsTo(Chapitre::class);
    }
}
