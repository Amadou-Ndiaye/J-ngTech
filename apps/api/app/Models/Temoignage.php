<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** Témoignage d'élève (prénom et classe seulement, jamais de nom de famille). */
#[Fillable(['prenom', 'classe', 'texte', 'ordre', 'est_mineur', 'accord_personne', 'accord_parental', 'publie'])]
class Temoignage extends Model
{
    protected $table = 'temoignages';

    /** @var array<string, string> */
    protected $casts = [
        'est_mineur' => 'boolean',
        'accord_personne' => 'boolean',
        'accord_parental' => 'boolean',
        'publie' => 'boolean',
    ];
}
