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
#[Fillable(['niveau_id', 'serie_id', 'filiere_id', 'semestre', 'annee_scolaire'])]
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

    /** Champs qui décrivent le parcours : en changer un archive l'ancien parcours. */
    public const CHAMPS_ACADEMIQUES = ['niveau_id', 'serie_id', 'filiere_id', 'semestre', 'annee_scolaire'];

    /**
     * Résumé lisible, ex. « Licence 1 · Informatique (UCAD) · Semestre 1 · 2026-2027 ».
     */
    public function resume(): string
    {
        $morceaux = [$this->niveau->libelle];

        if ($this->serie) {
            $morceaux[] = "Série {$this->serie->code}";
        }
        if ($this->filiere) {
            $etablissement = $this->filiere->etablissement;
            $morceaux[] = "{$this->filiere->libelle} (".($etablissement->sigle ?: $etablissement->nom).')';
        }
        if ($this->semestre) {
            $morceaux[] = "Semestre {$this->semestre}";
        }
        if ($this->annee_scolaire) {
            $morceaux[] = $this->annee_scolaire;
        }

        return implode(' · ', $morceaux);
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
