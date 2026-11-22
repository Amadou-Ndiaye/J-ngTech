<?php

namespace App\Http\Controllers;

use App\Models\Chapitre;
use App\Models\Lecon;
use App\Models\Programme;
use App\Models\Reglage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

/**
 * Catalogue public des cours (page « Catalogue », accessible aux visiteurs).
 *
 * Renvoie tous les cours ayant au moins une leçon publiée, avec leurs totaux et
 * le nombre de leçons accessibles en version gratuite (même règle que AccesContenu :
 * dans chaque chapitre, les N premières leçons publiées non marquées Premium).
 * Aucun contenu de leçon n'est renvoyé, seulement des titres et des totaux.
 * Le filtrage, la recherche et la pagination se font côté site.
 */
class CatalogueCoursController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $publie = fn (Builder $requete) => $requete->where('publie', true);
        $limite = Reglage::valeur('lecons_gratuites_par_chapitre');

        $cours = Programme::query()
            ->with([
                'matiere',
                'niveau.cycle',
                'serie',
                // Leçons publiées, dans l'ordre du chapitre (tri défini dans Chapitre::lecons()).
                'chapitres.lecons' => fn ($requete) => $requete
                    ->where('publie', true)
                    ->select(['id', 'chapitre_id', 'premium', 'ordre']),
            ])
            ->whereHas('lecons', $publie)
            ->withCount(['chapitres', 'lecons' => $publie, 'exercices' => $publie])
            ->orderBy('niveau_id')
            ->orderBy('id')
            ->get()
            ->map(function (Programme $programme) use ($limite) {
                $gratuites = $programme->chapitres->sum(
                    fn (Chapitre $chapitre) => $chapitre->lecons
                        ->values()
                        ->filter(fn (Lecon $lecon, int $rang) => ! $lecon->premium && $rang < $limite)
                        ->count()
                );

                return [
                    'id' => $programme->id,
                    'matiere' => $programme->matiere->libelle,
                    'niveau' => $programme->niveau->libelle,
                    'serie' => $programme->serie?->code,
                    'semestre' => $programme->semestre,
                    'cycle' => $programme->niveau->cycle->code,
                    'chapitres' => $programme->chapitres_count,
                    'lecons' => $programme->lecons_count,
                    'lecons_gratuites' => $gratuites,
                    'exercices' => $programme->exercices_count,
                ];
            });

        return response()->json(['data' => $cours]);
    }
}
