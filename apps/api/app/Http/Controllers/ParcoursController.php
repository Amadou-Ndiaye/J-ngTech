<?php

namespace App\Http\Controllers;

use App\Http\Requests\ParcoursRequest;
use App\Http\Resources\CycleResource;
use App\Http\Resources\EtablissementResource;
use App\Http\Resources\FiliereResource;
use App\Http\Resources\ParcoursResource;
use App\Http\Resources\SerieResource;
use App\Models\Cycle;
use App\Models\Etablissement;
use App\Models\Filiere;
use App\Models\Serie;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Parcours de l'apprenant connecté. */
class ParcoursController extends Controller
{
    /** Les choix possibles pour le formulaire « Mon parcours ». */
    public function referentiel(): JsonResponse
    {
        return response()->json([
            'data' => [
                'cycles' => CycleResource::collection(Cycle::with('niveaux')->orderBy('ordre')->get()),
                'series' => SerieResource::collection(Serie::orderBy('code')->get()),
                'etablissements' => EtablissementResource::collection(Etablissement::orderBy('nom')->get()),
                'filieres' => FiliereResource::collection(Filiere::orderBy('libelle')->get()),
            ],
        ]);
    }

    /** Son parcours actuel, ou null s'il ne l'a pas encore défini. */
    public function show(Request $request): JsonResponse
    {
        $parcours = $request->user()->parcours;

        return response()->json(['data' => $parcours ? new ParcoursResource($parcours) : null]);
    }

    /** Définit ou modifie son parcours. */
    public function update(ParcoursRequest $request): ParcoursResource
    {
        $parcours = $request->user()->parcours()->updateOrCreate([], $request->parcours())->fresh();
        // Garde l'utilisateur en mémoire à jour avec le nouveau parcours.
        $request->user()->setRelation('parcours', $parcours);

        return new ParcoursResource($parcours);
    }
}
