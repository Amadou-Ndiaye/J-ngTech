<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Leçon : texte (avec formules KaTeX entre $…$), vidéo YouTube et documents PDF facultatifs.
 * Son statut dit honnêtement d'où vient le contenu : démonstration, en relecture ou validé.
 */
#[Fillable(['chapitre_id', 'titre', 'ordre', 'contenu', 'video_url', 'statut', 'source', 'premium', 'publie'])]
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

    /** @return HasMany<Document, $this> */
    public function documents(): HasMany
    {
        return $this->hasMany(Document::class)->orderBy('ordre')->orderBy('id');
    }

    /** @return HasMany<Image, $this> */
    public function images(): HasMany
    {
        return $this->hasMany(Image::class)->orderBy('id');
    }

    /**
     * Identifiant YouTube (11 caractères) tiré d'un lien, ou null si le lien n'est pas YouTube.
     * Formes acceptées : youtube.com/watch?v=…, youtu.be/…, youtube.com/embed/…, youtube.com/shorts/…
     */
    public static function idYoutube(?string $lien): ?string
    {
        if ($lien === null || $lien === '') {
            return null;
        }

        $motif = '~^https?://(?:www\.|m\.)?(?:'
            .'youtube\.com/watch\?(?:[^#]*&)?v=|'
            .'youtube\.com/(?:embed|shorts|live)/|'
            .'youtube-nocookie\.com/embed/|'
            .'youtu\.be/'
            .')([A-Za-z0-9_-]{11})(?:[?&#/].*)?$~';

        return preg_match($motif, trim($lien), $resultat) === 1 ? $resultat[1] : null;
    }
}
