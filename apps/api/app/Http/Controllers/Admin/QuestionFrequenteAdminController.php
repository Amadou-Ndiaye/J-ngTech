<?php

namespace App\Http\Controllers\Admin;

use App\Models\QuestionFrequente;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/** @extends RessourceAdminController<QuestionFrequente> */
class QuestionFrequenteAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return QuestionFrequente::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'question' => ['required', 'string', 'max:255'],
            'reponse' => ['required', 'string', 'max:5000'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            'publie' => ['required', 'boolean'],
        ];
    }

    protected function liste(): Collection
    {
        return QuestionFrequente::orderBy('ordre')->orderBy('id')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'question' => $element->question,
            'reponse' => $element->reponse,
            'ordre' => $element->ordre,
            'publie' => $element->publie,
        ];
    }
}
