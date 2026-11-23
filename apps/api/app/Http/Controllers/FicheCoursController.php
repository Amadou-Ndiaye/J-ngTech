<?php

namespace App\Http\Controllers;

use App\Models\Chapitre;
use App\Models\Competence;
use App\Models\Exercice;
use App\Models\Lecon;
use App\Models\Programme;
use App\Models\Reglage;
use Illuminate\Http\JsonResponse;

/**
 * Fiche publique d'un cours (page « /cours/:id », accessible aux visiteurs).
 *
 * Renvoie le plan du cours : chapitres, titres des leçons et des exercices publiés,
 * chacun marqué gratuit ou Premium selon les règles de la version gratuite
 * (mêmes règles que AccesContenu pour un apprenant sans Premium).
 * Jamais de contenu de leçon ni de question : seulement des titres.
 */
class FicheCoursController extends Controller
{
    public function __invoke(Programme $programme): JsonResponse
    {
        $programme->load([
            'matiere',
            'niveau.cycle',
            'serie',
            'competences',
            'chapitres.lecons' => fn ($requete) => $requete
                ->where('publie', true)
                ->select(['id', 'chapitre_id', 'titre', 'premium', 'ordre']),
            'chapitres.exercices' => fn ($requete) => $requete
                ->where('publie', true)
                ->has('questions')
                ->select(['id', 'chapitre_id', 'titre', 'premium', 'ordre']),
        ]);

        // Même condition que le catalogue : un cours sans leçon publiée n'est pas montré.
        abort_if($programme->chapitres->every(fn (Chapitre $c) => $c->lecons->isEmpty()), 404);

        $limiteLecons = Reglage::valeur('lecons_gratuites_par_chapitre');
        $limiteExercices = Reglage::valeur('exercices_gratuits_par_chapitre');

        $chapitres = $programme->chapitres
            ->filter(fn (Chapitre $c) => $c->lecons->isNotEmpty() || $c->exercices->isNotEmpty())
            ->values()
            ->map(fn (Chapitre $chapitre) => [
                'titre' => $chapitre->titre,
                'objectifs' => $chapitre->listeObjectifs(),
                'lecons' => $chapitre->lecons->values()->map(fn (Lecon $lecon, int $rang) => [
                    'titre' => $lecon->titre,
                    'gratuit' => ! $lecon->premium && $rang < $limiteLecons,
                ]),
                'exercices' => $chapitre->exercices->values()->map(fn (Exercice $exercice, int $rang) => [
                    'titre' => $exercice->titre,
                    'gratuit' => ! $exercice->premium && $rang < $limiteExercices,
                ]),
            ]);

        $lecons = $chapitres->flatMap(fn (array $c) => $c['lecons']);
        $exercices = $chapitres->flatMap(fn (array $c) => $c['exercices']);

        return response()->json(['data' => [
            'id' => $programme->id,
            'matiere' => $programme->matiere->libelle,
            'niveau' => $programme->niveau->libelle,
            'serie' => $programme->serie?->code,
            'semestre' => $programme->semestre,
            'cycle' => $programme->niveau->cycle->code,
            'chapitres' => $chapitres->count(),
            'lecons' => $lecons->count(),
            'lecons_gratuites' => $lecons->where('gratuit', true)->count(),
            'exercices' => $exercices->count(),
            'lecons_gratuites_par_chapitre' => $limiteLecons,
            'competences' => $programme->competences->map(fn (Competence $c) => $c->presenter()),
            'plan' => $chapitres,
        ]]);
    }
}
