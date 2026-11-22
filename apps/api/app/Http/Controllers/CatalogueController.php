<?php

namespace App\Http\Controllers;

use App\Http\Resources\ParcoursResource;
use App\Models\Chapitre;
use App\Models\Lecon;
use App\Models\Programme;
use App\Services\AccesContenu;
use App\Services\ProchaineLecon;
use App\Services\Progression;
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

        $utilisateur = $request->user();
        $progression = new Progression($utilisateur);
        $acces = new AccesContenu($utilisateur);
        $terminees = $utilisateur->lectures()->whereNotNull('terminee_at')->pluck('lecon_id');

        $programmes = $parcours->programmes()
            ->with(['matiere', 'serie', 'chapitres'])
            ->join('matieres', 'matieres.id', '=', 'programmes.matiere_id')
            ->orderBy('matieres.libelle')
            ->select('programmes.*')
            ->get();

        $matieres = $programmes
            ->map(function (Programme $ligne) use ($progression, $acces, $terminees) {
                $score = $progression->scoreMatiere($ligne);
                $lecons = $ligne->chapitres->flatMap(fn (Chapitre $chapitre) => $acces->lecons($chapitre));

                return [
                    'id' => $ligne->id,
                    'matiere_id' => $ligne->matiere_id,
                    'libelle' => $ligne->matiere->libelle,
                    'credits' => $ligne->credits,
                    // Lycée : matière propre à sa série. Supérieur : matière de sa filière.
                    // Sinon : commune à toutes les séries / contenu général de la discipline.
                    'serie' => $ligne->serie?->code,
                    'specifique_filiere' => $ligne->filiere_id !== null,
                    'nombre_chapitres' => $ligne->chapitres->count(),
                    // Avancement : leçons publiées, terminées, et réservées au Premium (fermées).
                    'nombre_lecons' => $lecons->count(),
                    'lecons_terminees' => $lecons->filter(fn (Lecon $l) => $terminees->contains($l->id))->count(),
                    'lecons_premium' => $lecons->reject(fn (Lecon $l) => $l->getAttribute('ouverte'))->count(),
                    'score' => $score,
                    'maitrise' => $progression->maitrise($score),
                ];
            });

        return response()->json([
            'data' => [
                'parcours' => new ParcoursResource($parcours),
                'prochaine_lecon' => (new ProchaineLecon($utilisateur, $acces))->pour($programmes),
                'matieres' => $matieres->values(),
                'recommandations' => $progression->recommandations(),
            ],
        ]);
    }
}
