<?php

namespace App\Http\Controllers;

use App\Models\Exercice;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Niveau;
use Illuminate\Http\JsonResponse;

/**
 * Chiffres clés affichés sur la page d'accueil (accessible aux visiteurs).
 * Seuls des totaux sont renvoyés : aucune donnée personnelle.
 */
class ChiffresController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'niveaux' => Niveau::count(),
            'matieres' => Matiere::count(),
            'lecons' => Lecon::where('publie', true)->count(),
            'exercices' => Exercice::where('publie', true)->count(),
        ]]);
    }
}
