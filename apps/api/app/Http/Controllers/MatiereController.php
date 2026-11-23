<?php

namespace App\Http\Controllers;

use App\Models\Chapitre;
use App\Models\Competence;
use App\Models\Exercice;
use App\Models\Lecon;
use App\Models\Programme;
use App\Models\Sujet;
use App\Services\AccesContenu;
use App\Services\Progression;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Page d'une matière pour l'apprenant : plan complet des chapitres (visible par tous,
 * gratuit compris), leçons et exercices avec leur accès et la progression.
 */
class MatiereController extends Controller
{
    public function show(Request $request, Programme $programme): JsonResponse
    {
        $utilisateur = $request->user();
        $acces = new AccesContenu($utilisateur);

        if (! $acces->programmeDuParcours($programme)) {
            return response()->json(['message' => 'Cette matière ne fait pas partie de votre parcours.'], 403);
        }

        $progression = new Progression($utilisateur);
        $lectures = $utilisateur->lectures()->pluck('terminee_at', 'lecon_id');
        $programme->load(['matiere', 'niveau.cycle', 'chapitres']);
        $score = $progression->scoreMatiere($programme);

        return response()->json(['data' => [
            'id' => $programme->id,
            'matiere' => $programme->matiere->libelle,
            'niveau' => $programme->niveau->libelle,
            'semestre' => $programme->semestre,
            'credits' => $programme->credits,
            'ue' => $programme->uniteEnseignement?->intitule(),
            'premium_actif' => $acces->toutOuvert(),
            // Sujets d'entraînement : titres visibles par tous, ouverts au Premium seulement.
            'competences' => $programme->competences->map(fn (Competence $c) => $c->presenter()),
            'examen' => Sujet::examen($programme->niveau->cycle->code),
            'sujets' => $programme->sujets()->where('publie', true)->get()->map(fn (Sujet $sujet) => [
                'id' => $sujet->id,
                'titre' => $sujet->titre,
                'duree_minutes' => $sujet->duree_minutes,
                'statut' => $sujet->statut,
                'ouvert' => $acces->toutOuvert(),
            ]),
            'score' => $score,
            'maitrise' => $progression->maitrise($score),
            'chapitres' => $programme->chapitres->map(function (Chapitre $chapitre) use ($acces, $progression, $lectures) {
                $score = $progression->scoreChapitre($chapitre);

                return [
                    'id' => $chapitre->id,
                    'titre' => $chapitre->titre,
                    'resume' => $chapitre->resume,
                    'objectifs' => $chapitre->listeObjectifs(),
                    'score' => $score,
                    'maitrise' => $progression->maitrise($score),
                    'lecons' => $acces->lecons($chapitre)->map(fn (Lecon $lecon) => [
                        'id' => $lecon->id,
                        'titre' => $lecon->titre,
                        'statut' => $lecon->statut,
                        'premium' => $lecon->premium,
                        'ouverte' => $lecon->getAttribute('ouverte'),
                        // Repères affichés à côté du titre : vidéo, nombre de PDF.
                        'video' => $lecon->video_url !== null,
                        'nombre_documents' => $lecon->documents_count,
                        'etat' => match (true) {
                            ! $lectures->has($lecon->id) => null,
                            $lectures->get($lecon->id) === null => 'commencee',
                            default => 'terminee',
                        },
                    ]),
                    'exercices' => $acces->exercices($chapitre)->map(fn (Exercice $exercice) => [
                        'id' => $exercice->id,
                        'titre' => $exercice->titre,
                        'statut' => $exercice->statut,
                        'premium' => $exercice->premium,
                        'ouvert' => $exercice->getAttribute('ouvert'),
                        'score' => $progression->scoreExercice($exercice),
                    ]),
                ];
            }),
        ]]);
    }
}
