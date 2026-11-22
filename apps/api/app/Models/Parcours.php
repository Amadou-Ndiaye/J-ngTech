<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Parcours actuel d'un apprenant : son niveau, et selon le cycle
 * sa série (lycée) ou sa filière et son semestre (supérieur).
 */
#[Fillable(['niveau_id', 'serie_id', 'filiere_id', 'semestre'])]
class Parcours extends Model
{
    protected $table = 'parcours';

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsTo<Niveau, $this> */
    public function niveau(): BelongsTo
    {
        return $this->belongsTo(Niveau::class);
    }

    /** @return BelongsTo<Serie, $this> */
    public function serie(): BelongsTo
    {
        return $this->belongsTo(Serie::class);
    }

    /** @return BelongsTo<Filiere, $this> */
    public function filiere(): BelongsTo
    {
        return $this->belongsTo(Filiere::class);
    }

    /**
     * Les lignes de programme qui concernent ce parcours : c'est le catalogue.
     *
     * - moyen : les matières du niveau ;
     * - lycée : les matières communes à toutes les séries + celles de sa série ;
     * - supérieur : les matières générales du niveau et du semestre
     *   + celles de sa filière (s'il en a choisi une).
     *
     * @return Builder<Programme>
     */
    public function programmes(): Builder
    {
        return Programme::query()
            ->where('niveau_id', $this->niveau_id)
            ->where(fn (Builder $q) => $q->whereNull('serie_id')->orWhere('serie_id', $this->serie_id))
            ->where(fn (Builder $q) => $q->whereNull('filiere_id')->orWhere('filiere_id', $this->filiere_id))
            ->when($this->semestre !== null, fn (Builder $q) => $q->where('semestre', $this->semestre));
    }
}
