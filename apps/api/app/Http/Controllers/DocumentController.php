<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Services\AccesContenu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Envoi d'un PDF à l'apprenant : mêmes règles d'accès que sa leçon
 * (parcours, publication, gratuit / Premium).
 * ?telecharger=1 propose l'enregistrement sur le téléphone ; sinon il s'ouvre dans le navigateur.
 */
class DocumentController extends Controller
{
    public function __invoke(Request $request, Document $document): StreamedResponse
    {
        (new AccesContenu($request->user()))->autoriserLecon($document->lecon);

        $disque = Storage::disk(Document::DISQUE);
        abort_unless($disque->exists($document->chemin), 404, 'Fichier introuvable.');

        $nom = Str::slug($document->titre).'.pdf';
        $entetes = ['Content-Type' => 'application/pdf', 'Cache-Control' => 'private, max-age=3600'];

        return $request->boolean('telecharger')
            ? $disque->download($document->chemin, $nom, $entetes)
            : $disque->response($document->chemin, $nom, $entetes, 'inline');
    }
}
