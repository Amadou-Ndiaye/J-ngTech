<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Unité d'enseignement (UE) du supérieur : regroupe les modules d'un semestre. */
#[Fillable(['niveau_id', 'filiere_id', 'semestre', 'code', 'libelle', 'credits', 'ordre'])]
class UniteEnseignement extends Model
{
    protected $table = 'unites_enseignement';

    /** @var array<string, string> */
    protected $casts = ['semestre' => 'integer', 'credits' => 'integer', 'ordre' => 'integer'];

    /** @return BelongsTo<Niveau, $this> */
    public function niveau(): BelongsTo
    {
        return $this->belongsTo(Niveau::class);
    }

    /** @return BelongsTo<Filiere, $this> */
    public function filiere(): BelongsTo
    {
        return $this->belongsTo(Filiere::class);
    }

    /** @return HasMany<Programme, $this> */
    public function programmes(): HasMany
    {
        return $this->hasMany(Programme::class);
    }

    /** Ex. « UE1 – Mathématiques fondamentales ». */
    public function intitule(): string
    {
        return $this->code ? "{$this->code} – {$this->libelle}" : $this->libelle;
    }

    /** Ce que reçoit l'apprenant. @return array<string, mixed> */
    public function resume(): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'libelle' => $this->libelle,
            'credits' => $this->credits,
            'ordre' => $this->ordre,
        ];
    }
}
