<?php

namespace App\Http\Controllers\Admin;

use App\Models\Chapitre;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/** @extends RessourceAdminController<Chapitre> */
class ChapitreController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Chapitre::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'programme_id' => ['required', 'integer', 'exists:programmes,id'],
            'titre' => ['required', 'string', 'max:200'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            'resume' => ['nullable', 'string', 'max:2000'],
            'objectifs' => ['nullable', 'string', 'max:3000'],
        ];
    }

    protected function liste(): Collection
    {
        return Chapitre::with('programme.niveau', 'programme.matiere', 'programme.serie', 'programme.filiere')
            ->orderBy('programme_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'programme_id' => $element->programme_id,
            'programme' => $element->programme->libelleComplet(),
            'titre' => $element->titre,
            'ordre' => $element->ordre,
            'resume' => $element->resume,
            'objectifs' => $element->objectifs,
        ];
    }
}
