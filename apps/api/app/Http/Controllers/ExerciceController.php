<?php

namespace App\Http\Controllers;

use App\Models\Exercice;
use App\Models\Question;
use App\Models\Tentative;
use App\Services\AccesContenu;
use App\Services\Progression;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Exercices (quiz) : questions sans les réponses, puis correction automatique. */
class ExerciceController extends Controller
{
    public function show(Request $request, Exercice $exercice): JsonResponse
    {
        (new AccesContenu($request->user()))->autoriserExercice($exercice);
        $chapitre = $exercice->chapitre->load('programme.matiere');

        return response()->json(['data' => [
            'id' => $exercice->id,
            'titre' => $exercice->titre,
            'statut' => $exercice->statut,
            'source' => $exercice->source,
            'chapitre' => ['id' => $chapitre->id, 'titre' => $chapitre->titre],
            'matiere' => [
                'programme_id' => $chapitre->programme_id,
                'libelle' => $chapitre->programme->matiere->libelle,
            ],
            'dernier_score' => (new Progression($request->user()))->scoreExercice($exercice),
            // Jamais la bonne réponse ici : elle n'est donnée qu'après l'envoi.
            'questions' => $exercice->questions->map(fn (Question $q) => [
                'id' => $q->id,
                'enonce' => $q->enonce,
                'choix' => $q->choix,
            ]),
        ]]);
    }

    /** Corrige les réponses, enregistre le score et renvoie la correction. */
    public function repondre(Request $request, Exercice $exercice): JsonResponse
    {
        $acces = new AccesContenu($request->user());
        $acces->autoriserExercice($exercice);

        $request->validate([
            'reponses' => ['present', 'array'],
            'reponses.*' => ['nullable', 'integer', 'min:1'],
        ]);
        $reponses = $request->input('reponses', []);

        $questions = $exercice->questions;
        $corrections = $questions->map(function (Question $q) use ($reponses, $acces) {
            $reponse = isset($reponses[$q->id]) ? (int) $reponses[$q->id] : null;

            return [
                'question_id' => $q->id,
                'reponse' => $reponse,
                'bonne_reponse' => $q->bonne_reponse,
                'correcte' => $reponse === $q->bonne_reponse,
                // Corrigé détaillé : Premium.
                'explication' => $acces->corrigesDetailles() ? $q->explication : null,
            ];
        });

        $bonnes = $corrections->where('correcte', true)->count();
        $total = $questions->count();
        $score = $total > 0 ? (int) round(100 * $bonnes / $total) : 0;

        Tentative::create([
            'user_id' => $request->user()->id,
            'exercice_id' => $exercice->id,
            'score' => $score,
            'bonnes' => $bonnes,
            'total' => $total,
            'reponses' => $corrections->pluck('reponse', 'question_id'),
        ]);

        return response()->json(['data' => [
            'score' => $score,
            'bonnes' => $bonnes,
            'total' => $total,
            'maitrise' => (new Progression($request->user()))->maitrise($score),
            'corriges_detailles' => $acces->corrigesDetailles(),
            'corrections' => $corrections->values(),
        ]], 201);
    }
}
