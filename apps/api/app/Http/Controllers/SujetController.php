<?php

namespace App\Http\Controllers;

use App\Models\Sujet;
use App\Services\AccesContenu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Sujet d'entraînement pour l'apprenant : parcours, publication et Premium vérifiés.
 * Le corrigé est envoyé avec l'énoncé ; le site ne l'affiche qu'à la demande.
 */
class SujetController extends Controller
{
    public function show(Request $request, Sujet $sujet): JsonResponse
    {
        (new AccesContenu($request->user()))->autoriserSujet($sujet);
        $sujet->load('programme.matiere', 'programme.niveau.cycle');
        $programme = $sujet->programme;

        return response()->json(['data' => [
            'id' => $sujet->id,
            'titre' => $sujet->titre,
            'examen' => Sujet::examen($programme->niveau->cycle->code),
            'duree_minutes' => $sujet->duree_minutes,
            'enonce' => $sujet->enonce,
            'enonce_pdf' => $sujet->pdf('enonce'),
            'corrige' => $sujet->corrige,
            'corrige_pdf' => $sujet->pdf('corrige'),
            'statut' => $sujet->statut,
            'source' => $sujet->source,
            'matiere' => [
                'programme_id' => $programme->id,
                'libelle' => $programme->matiere->libelle,
                'niveau' => $programme->niveau->libelle,
            ],
        ]]);
    }

    /** PDF de l'énoncé ou du corrigé. ?telecharger=1 propose l'enregistrement. */
    public function pdf(Request $request, Sujet $sujet, string $piece): StreamedResponse
    {
        abort_unless(in_array($piece, Sujet::PIECES, true), 404);
        (new AccesContenu($request->user()))->autoriserSujet($sujet);

        $chemin = $sujet->{$piece.'_pdf'};
        $disque = Storage::disk(Sujet::DISQUE);
        abort_unless($chemin && $disque->exists($chemin), 404, 'Fichier introuvable.');

        $nom = Str::slug($sujet->titre.' '.($piece === 'corrige' ? 'corrigé' : 'énoncé')).'.pdf';
        $entetes = ['Content-Type' => 'application/pdf', 'Cache-Control' => 'private, max-age=3600'];

        return $request->boolean('telecharger')
            ? $disque->download($chemin, $nom, $entetes)
            : $disque->response($chemin, $nom, $entetes, 'inline');
    }
}
