<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Document PDF d'une leçon (fiche, sujet, corrigé…).
 * Le fichier est privé : il n'est servi qu'à qui peut lire la leçon.
 */
#[Fillable(['lecon_id', 'titre', 'ordre', 'chemin', 'taille'])]
class Document extends Model
{
    /** Disque et dossier de rangement des fichiers. */
    public const DISQUE = 'local';

    public const DOSSIER = 'documents';

    /** Taille maximale d'un PDF, en kilo-octets (10 Mo). */
    public const TAILLE_MAX_KO = 10240;

    protected $table = 'documents';

    /** @return BelongsTo<Lecon, $this> */
    public function lecon(): BelongsTo
    {
        return $this->belongsTo(Lecon::class);
    }
}
