<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Schéma ou image d'une leçon (géométrie, sciences…).
 * Placée dans le texte avec le code « [[image 12]] » ; sinon affichée à la fin de la leçon.
 * Le fichier est privé : il n'est servi qu'à qui peut lire la leçon.
 */
#[Fillable(['lecon_id', 'description', 'legende', 'chemin', 'type', 'largeur', 'hauteur', 'taille'])]
class Image extends Model
{
    public const DISQUE = 'local';

    public const DOSSIER = 'images';

    /** Taille maximale d'une image, en kilo-octets : pages légères pour les petits forfaits. */
    public const TAILLE_MAX_KO = 300;

    /** Largeur et hauteur maximales, en pixels. */
    public const DIMENSION_MAX = 2000;

    /** Formats acceptés. Pas de SVG : un SVG peut contenir du code. */
    public const FORMATS = ['jpg', 'jpeg', 'png', 'webp'];

    protected $table = 'images';

    /** @return BelongsTo<Lecon, $this> */
    public function lecon(): BelongsTo
    {
        return $this->belongsTo(Lecon::class);
    }

    /** Code à coller dans le texte de la leçon pour placer l'image. */
    public function code(): string
    {
        return "[[image {$this->id}]]";
    }
}
