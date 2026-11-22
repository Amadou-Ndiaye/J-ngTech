<?php

namespace App\Http\Controllers\Admin;

use App\Models\Abonnement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/**
 * Activation manuelle du Premium (après un paiement par mobile money),
 * avec une date de début et une date de fin.
 *
 * @extends RessourceAdminController<Abonnement>
 */
class AbonnementController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Abonnement::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'formule' => ['required', Rule::in(Abonnement::FORMULES)],
            'debut' => ['required', 'date'],
            'fin' => ['required', 'date', 'after_or_equal:debut'],
            'note' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function messages(): array
    {
        return ['fin.after_or_equal' => 'La date de fin doit être après la date de début.'];
    }

    protected function liste(): Collection
    {
        return Abonnement::with('user')->latest('debut')->get();
    }

    protected function presenter(Model $element): array
    {
        $aujourdhui = now()->toDateString();

        return [
            'id' => $element->id,
            'user_id' => $element->user_id,
            'utilisateur' => $element->user
                ? "{$element->user->prenom} {$element->user->nom} ({$element->user->contact()})"
                : 'Compte supprimé',
            'formule' => $element->formule,
            'debut' => $element->debut->toDateString(),
            'fin' => $element->fin->toDateString(),
            'note' => $element->note,
            'actif' => $element->debut->toDateString() <= $aujourdhui && $element->fin->toDateString() >= $aujourdhui,
        ];
    }
}
