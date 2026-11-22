<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** Réglage modifiable par l'administrateur (seuils de maîtrise, limites du gratuit). */
#[Fillable(['valeur'])]
class Reglage extends Model
{
    protected $table = 'reglages';

    /** @var array<string, string> */
    protected $casts = ['valeur' => 'integer'];

    public static function valeur(string $cle): int
    {
        return (int) static::where('cle', $cle)->value('valeur');
    }
}
