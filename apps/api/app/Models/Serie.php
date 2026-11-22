<?php

namespace App\Models;

use Database\Factories\SerieFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/** Série du lycée (saisie par l'administrateur, aucune liste imposée). */
#[Fillable(['code', 'libelle'])]
class Serie extends Model
{
    /** @use HasFactory<SerieFactory> */
    use HasFactory;

    protected $table = 'series';
}
