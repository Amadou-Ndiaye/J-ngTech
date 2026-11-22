<?php

namespace App\Http\Controllers;

use App\Models\QuestionFrequente;
use Illuminate\Http\JsonResponse;

/** Page publique « Questions fréquentes » : seulement les questions publiées, dans l'ordre. */
class QuestionsFrequentesController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $questions = QuestionFrequente::where('publie', true)
            ->orderBy('ordre')
            ->orderBy('id')
            ->get(['id', 'question', 'reponse']);

        return response()->json(['data' => $questions]);
    }
}
