<?php

namespace App\Http\Controllers\Admin;

use App\Models\Question;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Questions à choix multiples. Dans le formulaire, les choix sont saisis
 * un par ligne et la bonne réponse est le numéro de la ligne (1, 2, 3…).
 *
 * @extends RessourceAdminController<Question>
 */
class QuestionController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Question::class;
    }

    protected function preparer(Request $request): void
    {
        if (is_string($request->input('choix'))) {
            $lignes = preg_split('/\R/', $request->input('choix'));
            $request->merge(['choix' => array_values(array_filter(array_map('trim', $lignes), fn ($l) => $l !== ''))]);
        }
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'exercice_id' => ['required', 'integer', 'exists:exercices,id'],
            'ordre' => ['required', 'integer', 'between:1,200'],
            'enonce' => ['required', 'string', 'max:5000'],
            'choix' => ['required', 'array', 'min:2', 'max:6'],
            'choix.*' => ['string', 'max:500'],
            'bonne_reponse' => ['required', 'integer', 'min:1', 'max:'.max(1, count((array) $request->input('choix')))],
            'explication' => ['nullable', 'string', 'max:5000'],
        ];
    }

    protected function messages(): array
    {
        return [
            'choix.min' => 'Saisissez au moins 2 choix (un par ligne).',
            'choix.max' => 'Saisissez au plus 6 choix.',
            'bonne_reponse.max' => 'La bonne réponse doit être le numéro d\'une des lignes de choix.',
        ];
    }

    protected function liste(): Collection
    {
        return Question::with('exercice')->orderBy('exercice_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'exercice_id' => $element->exercice_id,
            'exercice' => $element->exercice->titre,
            'ordre' => $element->ordre,
            'enonce' => $element->enonce,
            'choix' => implode("\n", $element->choix),
            'bonne_reponse' => $element->bonne_reponse,
            'explication' => $element->explication,
        ];
    }
}
