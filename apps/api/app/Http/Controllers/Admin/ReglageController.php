<?php

namespace App\Http\Controllers\Admin;

use App\Models\Reglage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Réglages modifiables sans toucher au code (seuils de maîtrise, limites du gratuit).
 * On ne peut que modifier leur valeur : ni ajout ni suppression.
 *
 * @extends RessourceAdminController<Reglage>
 */
class ReglageController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Reglage::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return ['valeur' => ['required', 'integer', 'between:0,100']];
    }

    protected function verifier(array $donnees, ?Model $element): void
    {
        $seuils = Reglage::whereIn('cle', ['seuil_a_revoir', 'seuil_maitrise'])->pluck('valeur', 'cle');
        if (! $element || ! $seuils->has($element->cle)) {
            return;
        }

        $seuils[$element->cle] = $donnees['valeur'];
        if ($seuils['seuil_a_revoir'] >= $seuils['seuil_maitrise']) {
            $this->erreur('valeur', 'Le seuil « À revoir » doit rester inférieur au seuil « Maîtrisé ».');
        }
    }

    protected function liste(): Collection
    {
        return Reglage::orderBy('id')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'cle' => $element->cle,
            'libelle' => $element->libelle,
            'valeur' => $element->valeur,
        ];
    }
}
