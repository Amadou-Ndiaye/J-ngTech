<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\Image;
use App\Models\Lecon;
use App\Models\Lecture;
use App\Services\AccesContenu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/** Lecture d'une leçon par l'apprenant. */
class LeconController extends Controller
{
    public function show(Request $request, Lecon $lecon): JsonResponse
    {
        $acces = new AccesContenu($request->user());
        $acces->autoriserLecon($lecon);

        // L'ouverture est mémorisée pour pouvoir recommander « Reprendre la leçon ».
        $lecture = Lecture::firstOrCreate(['user_id' => $request->user()->id, 'lecon_id' => $lecon->id]);
        $lecture->touch();

        $chapitre = $lecon->chapitre->load('programme.matiere', 'programme.niveau');
        $ids = $acces->lecons($chapitre)->pluck('id')->values();
        $position = $ids->search($lecon->id);

        return response()->json(['data' => [
            'id' => $lecon->id,
            'titre' => $lecon->titre,
            'contenu' => $lecon->contenu,
            // Seul l'identifiant est envoyé : Angular construit lui-même l'adresse YouTube.
            'video_youtube_id' => Lecon::idYoutube($lecon->video_url),
            'documents' => $lecon->documents->map(fn (Document $document) => [
                'id' => $document->id,
                'titre' => $document->titre,
                'taille' => $document->taille,
            ])->values(),
            // Schémas et images : placés dans le texte par le code [[image <id>]].
            'images' => $lecon->images->map(fn (Image $image) => [
                'id' => $image->id,
                'description' => $image->description,
                'legende' => $image->legende,
                'largeur' => $image->largeur,
                'hauteur' => $image->hauteur,
            ])->values(),
            'statut' => $lecon->statut,
            'source' => $lecon->source,
            'premium' => $lecon->premium,
            'terminee' => $lecture->terminee_at !== null,
            'chapitre' => ['id' => $chapitre->id, 'titre' => $chapitre->titre],
            'matiere' => [
                'programme_id' => $chapitre->programme_id,
                'libelle' => $chapitre->programme->matiere->libelle,
                'niveau' => $chapitre->programme->niveau->libelle,
            ],
            'precedente_id' => $position === false || $position === 0 ? null : $ids->get($position - 1),
            'suivante_id' => $position === false ? null : $ids->get($position + 1),
        ]]);
    }

    public function terminer(Request $request, Lecon $lecon): Response
    {
        (new AccesContenu($request->user()))->autoriserLecon($lecon);

        Lecture::updateOrCreate(
            ['user_id' => $request->user()->id, 'lecon_id' => $lecon->id],
            ['terminee_at' => now()],
        );

        return response()->noContent();
    }
}
