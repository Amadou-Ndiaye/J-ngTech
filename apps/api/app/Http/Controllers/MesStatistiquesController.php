<?php

namespace App\Http\Controllers;

use App\Services\AccesContenu;
use App\Services\Progression;
use App\Services\Statistiques;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Statistiques de progression détaillées de l'apprenant : réservées au Premium. */
class MesStatistiquesController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $utilisateur = $request->user();

        if (! (new AccesContenu($utilisateur))->toutOuvert()) {
            return response()->json([
                'message' => 'Les statistiques détaillées sont réservées aux abonnés Premium.',
                'premium' => true,
            ], 403);
        }

        $parcours = $utilisateur->parcours;
        if ($parcours === null) {
            return response()->json(['message' => 'Définissez d\'abord votre parcours.'], 409);
        }

        $programmes = $parcours->programmes()
            ->with(['matiere', 'chapitres.lecons', 'chapitres.exercices'])
            ->join('matieres', 'matieres.id', '=', 'programmes.matiere_id')
            ->orderBy('matieres.libelle')
            ->select('programmes.*')
            ->get();

        return response()->json([
            'data' => (new Statistiques($utilisateur, new Progression($utilisateur)))->tout($programmes),
        ]);
    }
}
