<?php

namespace App\Models;

use Database\Factories\MatiereFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Discipline enseignée (Mathématiques, SVT, Algèbre linéaire…).
 * Dans le supérieur, une matière correspond à un élément constitutif (EC).
 */
#[Fillable(['libelle'])]
class Matiere extends Model
{
    /** @use HasFactory<MatiereFactory> */
    use HasFactory;

    protected $table = 'matieres';
}
