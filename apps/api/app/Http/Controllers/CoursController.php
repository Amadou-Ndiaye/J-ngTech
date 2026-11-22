<?php

namespace App\Http\Controllers;

use App\Models\Programme;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

/**
 * Vitrine des cours pour la page d'accueil (accessible aux visiteurs).
 * Seuls les cours ayant au moins une leçon publiée sont montrés ;
 * aucun contenu de leçon n'est renvoyé, seulement des titres et des totaux.
 */
class CoursController extends Controller
{
    private const NOMBRE_MAXIMUM = 6;

    public function __invoke(): JsonResponse
    {
        $publie = fn (Builder $requete) => $requete->where('publie', true);

        $cours = Programme::query()
            ->with(['matiere', 'niveau.cycle', 'serie'])
            ->whereHas('lecons', $publie)
            ->withCount(['chapitres', 'lecons' => $publie, 'exercices' => $publie])
            ->orderByDesc('lecons_count')
            ->orderBy('id')
            ->limit(self::NOMBRE_MAXIMUM)
            ->get()
            ->map(fn (Programme $programme) => [
                'id' => $programme->id,
                'matiere' => $programme->matiere->libelle,
                'niveau' => $programme->niveau->libelle,
                'serie' => $programme->serie?->code,
                'semestre' => $programme->semestre,
                'cycle' => $programme->niveau->cycle->code,
                'chapitres' => $programme->chapitres_count,
                'lecons' => $programme->lecons_count,
                'exercices' => $programme->exercices_count,
            ]);

        return response()->json(['data' => $cours]);
    }
}
