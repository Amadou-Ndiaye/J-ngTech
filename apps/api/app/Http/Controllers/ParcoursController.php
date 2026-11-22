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
use App\Models\Parcours;
use App\Models\ParcoursHistorique;
use App\Models\Serie;
use App\Support\AnneeScolaire;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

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
                // Années proposées, et celle cochée par défaut.
                'annees_scolaires' => AnneeScolaire::choixPossibles(),
                'annee_courante' => AnneeScolaire::courante(),
            ],
        ]);
    }

    /** Son parcours actuel, ou null s'il ne l'a pas encore défini. */
    public function show(Request $request): JsonResponse
    {
        $parcours = $request->user()->parcours;

        return response()->json(['data' => $parcours ? new ParcoursResource($parcours) : null]);
    }

    /**
     * Définit ou modifie son parcours. L'ancien parcours, s'il change,
     * est archivé dans son historique (passage en classe supérieure…).
     */
    public function update(ParcoursRequest $request): ParcoursResource
    {
        $utilisateur = $request->user();
        $nouveau = $request->parcours();

        $parcours = DB::transaction(function () use ($utilisateur, $nouveau) {
            $ancien = $utilisateur->parcours;

            if ($ancien !== null && $this->aChange($ancien, $nouveau)) {
                $utilisateur->historique()->create([
                    ...$ancien->only(Parcours::CHAMPS_ACADEMIQUES),
                    'resume' => $ancien->resume(),
                    'du' => $ancien->updated_at ?? $ancien->created_at ?? now(),
                    'au' => now(),
                ]);
            }

            return $utilisateur->parcours()->updateOrCreate([], $nouveau)->fresh();
        });
        // Garde l'utilisateur en mémoire à jour avec le nouveau parcours.
        $request->user()->setRelation('parcours', $parcours);

        return new ParcoursResource($parcours);
    }

    /** Ses parcours passés, du plus récent au plus ancien. */
    public function historique(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $request->user()->historique()->get()->map(fn (ParcoursHistorique $h) => [
                'id' => $h->id,
                'resume' => $h->resume,
                'annee_scolaire' => $h->annee_scolaire,
                'du' => $h->du->toDateString(),
                'au' => $h->au->toDateString(),
            ])->values(),
        ]);
    }

    /** Retire une ligne de son historique (ex. un parcours choisi par erreur). */
    public function retirerDeLHistorique(Request $request, int $id): Response
    {
        $request->user()->historique()->findOrFail($id)->delete();

        return response()->noContent();
    }

    /** @param  array<string, mixed>  $nouveau */
    private function aChange(Parcours $ancien, array $nouveau): bool
    {
        foreach (Parcours::CHAMPS_ACADEMIQUES as $champ) {
            if ($ancien->getAttribute($champ) != $nouveau[$champ]) {
                return true;
            }
        }

        return false;
    }
}
