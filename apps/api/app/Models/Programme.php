<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

/**
 * Ligne de programme : une matière enseignée à un niveau,
 * éventuellement pour une série (lycée) ou une filière et un semestre (supérieur).
 */
#[Fillable(['matiere_id', 'niveau_id', 'serie_id', 'filiere_id', 'unite_enseignement_id', 'semestre', 'credits'])]
class Programme extends Model
{
    protected $table = 'programmes';

    /** @return BelongsTo<Matiere, $this> */
    public function matiere(): BelongsTo
    {
        return $this->belongsTo(Matiere::class);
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
     * Supérieur : l'unité d'enseignement (UE) qui regroupe ce module, s'il y en a une.
     *
     * @return BelongsTo<UniteEnseignement, $this>
     */
    public function uniteEnseignement(): BelongsTo
    {
        return $this->belongsTo(UniteEnseignement::class);
    }

    /** Ex. « Licence 1 · Algèbre · Contenu général · S1 » (pour l'administration). */
    public function libelleComplet(): string
    {
        $this->loadMissing(['niveau', 'matiere', 'serie', 'filiere']);
        $morceaux = [$this->niveau->libelle, $this->matiere->libelle];

        if ($this->serie) {
            $morceaux[] = 'Série '.$this->serie->code;
        }
        if ($this->semestre !== null) {
            $morceaux[] = $this->filiere?->libelle ?? 'Contenu général';
            $morceaux[] = 'S'.$this->semestre;
        }

        return implode(' · ', $morceaux);
    }

    /** @return HasMany<Competence, $this> */
    public function competences(): HasMany
    {
        return $this->hasMany(Competence::class)->orderBy('ordre')->orderBy('id');
    }

    /** @return HasMany<Sujet, $this> */
    public function sujets(): HasMany
    {
        return $this->hasMany(Sujet::class)->orderBy('ordre')->orderBy('id');
    }

    /** @return HasMany<Chapitre, $this> */
    public function chapitres(): HasMany
    {
        return $this->hasMany(Chapitre::class)->orderBy('ordre')->orderBy('id');
    }

    /** @return HasManyThrough<Lecon, Chapitre, $this> */
    public function lecons(): HasManyThrough
    {
        return $this->hasManyThrough(Lecon::class, Chapitre::class);
    }

    /** @return HasManyThrough<Exercice, Chapitre, $this> */
    public function exercices(): HasManyThrough
    {
        return $this->hasManyThrough(Exercice::class, Chapitre::class);
    }
}
