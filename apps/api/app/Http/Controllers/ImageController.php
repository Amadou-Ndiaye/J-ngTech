<?php

namespace App\Http\Controllers;

use App\Models\Image;
use App\Services\AccesContenu;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Envoi d'une image de leçon : mêmes règles d'accès que sa leçon
 * (parcours, publication, gratuit / Premium).
 */
class ImageController extends Controller
{
    public function __invoke(Request $request, Image $image): StreamedResponse
    {
        (new AccesContenu($request->user()))->autoriserLecon($image->lecon);

        $disque = Storage::disk(Image::DISQUE);
        abort_unless($disque->exists($image->chemin), 404, 'Image introuvable.');

        // Gardée un jour dans le téléphone de l'élève : elle n'est pas retéléchargée à chaque visite.
        return $disque->response($image->chemin, null, [
            'Content-Type' => $image->type,
            'Cache-Control' => 'private, max-age=86400',
        ]);
    }
}
