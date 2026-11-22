<?php

namespace App\Http\Controllers;

use App\Http\Resources\ParcoursResource;
use App\Models\Programme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Catalogue de l'apprenant : les matières de son parcours. */
class CatalogueController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $parcours = $request->user()->parcours;

        if ($parcours === null) {
            return response()->json(['message' => 'Définissez d\'abord votre parcours.'], 409);
        }

        $matieres = $parcours->programmes()
            ->with(['matiere', 'serie'])
            ->join('matieres', 'matieres.id', '=', 'programmes.matiere_id')
            ->orderBy('matieres.libelle')
            ->select('programmes.*')
            ->get()
            ->map(fn (Programme $ligne) => [
                'id' => $ligne->id,
                'matiere_id' => $ligne->matiere_id,
                'libelle' => $ligne->matiere->libelle,
                'credits' => $ligne->credits,
                // Lycée : matière propre à sa série. Supérieur : matière de sa filière.
                // Sinon : commune à toutes les séries / contenu général de la discipline.
                'serie' => $ligne->serie?->code,
                'specifique_filiere' => $ligne->filiere_id !== null,
            ]);

        return response()->json([
            'data' => [
                'parcours' => new ParcoursResource($parcours),
                'matieres' => $matieres,
            ],
        ]);
    }
}
