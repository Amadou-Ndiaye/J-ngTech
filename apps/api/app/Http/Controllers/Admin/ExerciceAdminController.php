<?php

namespace App\Http\Controllers\Admin;

use App\Models\Exercice;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/** @extends RessourceAdminController<Exercice> */
class ExerciceAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Exercice::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'chapitre_id' => ['required', 'integer', 'exists:chapitres,id'],
            'titre' => ['required', 'string', 'max:200'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            ...LeconAdminController::reglesStatut(),
        ];
    }

    protected function messages(): array
    {
        return ['source.required_if' => 'Indiquez la source de référence : elle est obligatoire pour un contenu validé.'];
    }

    protected function liste(): Collection
    {
        return Exercice::with('chapitre.programme')->withCount('questions')
            ->orderBy('chapitre_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'chapitre_id' => $element->chapitre_id,
            'chapitre' => $element->chapitre->programme->libelleComplet().' · '.$element->chapitre->titre,
            'titre' => $element->titre,
            'ordre' => $element->ordre,
            'statut' => $element->statut,
            'source' => $element->source,
            'premium' => $element->premium,
            'publie' => $element->publie,
            'nombre_questions' => $element->questions_count ?? $element->questions()->count(),
        ];
    }
}
