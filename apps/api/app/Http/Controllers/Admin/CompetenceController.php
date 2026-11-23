<?php

namespace App\Http\Controllers\Admin;

use App\Models\Competence;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Compétences d'une matière du programme (cahier des charges, 4.A à 4.C).
 *
 * @extends RessourceAdminController<Competence>
 */
class CompetenceController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Competence::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'programme_id' => ['required', 'integer', 'exists:programmes,id'],
            'code' => ['nullable', 'string', 'max:20'],
            'libelle' => ['required', 'string', 'max:300'],
            'source' => ['nullable', 'string', 'max:255'],
            'ordre' => ['required', 'integer', 'between:1,99'],
        ];
    }

    protected function liste(): Collection
    {
        return Competence::with('programme.niveau', 'programme.matiere', 'programme.serie', 'programme.filiere')
            ->orderBy('programme_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'programme_id' => $element->programme_id,
            'programme' => $element->programme->libelleComplet(),
            'code' => $element->code,
            'libelle' => $element->libelle,
            'source' => $element->source,
            'ordre' => $element->ordre,
        ];
    }
}
