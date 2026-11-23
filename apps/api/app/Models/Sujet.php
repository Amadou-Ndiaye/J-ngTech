<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Sujet d'entraînement à un examen, pour une matière du programme. Toujours Premium.
 * Énoncé et corrigé en texte et/ou en PDF.
 */
#[Fillable([
    'programme_id', 'titre', 'ordre', 'duree_minutes', 'enonce', 'corrige',
    'enonce_pdf', 'enonce_pdf_taille', 'corrige_pdf', 'corrige_pdf_taille',
    'statut', 'source', 'publie',
])]
class Sujet extends Model
{
    public const DISQUE = 'local';

    public const DOSSIER = 'sujets';

    /** Les deux pièces possibles : énoncé et corrigé. */
    public const PIECES = ['enonce', 'corrige'];

    /** @var array<string, string> */
    protected $casts = [
        'publie' => 'boolean',
        'ordre' => 'integer',
        'duree_minutes' => 'integer',
        'enonce_pdf_taille' => 'integer',
        'corrige_pdf_taille' => 'integer',
    ];

    /** @return BelongsTo<Programme, $this> */
    public function programme(): BelongsTo
    {
        return $this->belongsTo(Programme::class);
    }

    /** Examen préparé selon le cycle : BFEM, baccalauréat ou examens semestriels. */
    public static function examen(string $codeCycle): string
    {
        return match ($codeCycle) {
            Cycle::MOYEN => 'BFEM',
            Cycle::SECONDAIRE => 'baccalauréat',
            default => 'examens semestriels',
        };
    }

    /** Taille du PDF d'une pièce, ou null s'il n'y en a pas. */
    public function pdf(string $piece): ?array
    {
        return $this->{$piece.'_pdf'} ? ['taille' => $this->{$piece.'_pdf_taille'}] : null;
    }
}
