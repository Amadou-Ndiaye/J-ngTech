<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** Question de la page publique « Questions fréquentes ». */
#[Fillable(['question', 'reponse', 'ordre', 'publie'])]
class QuestionFrequente extends Model
{
    protected $table = 'questions_frequentes';

    /** @var array<string, string> */
    protected $casts = ['publie' => 'boolean'];
}
