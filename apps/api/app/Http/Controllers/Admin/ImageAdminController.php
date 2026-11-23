<?php

namespace App\Http\Controllers\Admin;

use App\Models\Image;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

/**
 * Schémas et images des leçons.
 * Le fichier est obligatoire à l'ajout ; à la modification, il remplace l'ancien s'il est envoyé.
 *
 * @extends RessourceAdminController<Image>
 */
class ImageAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Image::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'lecon_id' => ['required', 'integer', 'exists:lecons,id'],
            'description' => ['required', 'string', 'max:300'],
            'legende' => ['nullable', 'string', 'max:200'],
            'fichier' => [
                $element ? 'nullable' : 'required',
                'file',
                'mimes:'.implode(',', Image::FORMATS),
                'max:'.Image::TAILLE_MAX_KO,
                'dimensions:max_width='.Image::DIMENSION_MAX.',max_height='.Image::DIMENSION_MAX,
            ],
        ];
    }

    protected function messages(): array
    {
        return [
            'description.required' => 'Décrivez l’image : ce texte est lu aux élèves qui ne la voient pas.',
            'fichier.required' => 'Choisissez l’image à envoyer.',
            'fichier.mimes' => 'L’image doit être au format JPG, PNG ou WebP.',
            'fichier.max' => 'L’image est trop lourde (300 Ko au maximum). Réduisez-la ou compressez-la avant de l’envoyer.',
            'fichier.dimensions' => 'L’image est trop grande (2000 pixels de côté au maximum).',
            'fichier.uploaded' => 'L’envoi de l’image a échoué. Réessayez.',
        ];
    }

    protected function completer(Request $request, array $donnees, ?Model $element): array
    {
        $fichier = $donnees['fichier'] ?? null;
        unset($donnees['fichier']);

        if ($fichier instanceof UploadedFile) {
            [$largeur, $hauteur] = getimagesize($fichier->getRealPath()) ?: [0, 0];

            $donnees['chemin'] = $fichier->store(Image::DOSSIER, Image::DISQUE);
            $donnees['type'] = $fichier->getMimeType();
            $donnees['largeur'] = $largeur;
            $donnees['hauteur'] = $hauteur;
            $donnees['taille'] = $fichier->getSize();

            // L'ancien fichier est remplacé : on le supprime.
            if ($element) {
                Storage::disk(Image::DISQUE)->delete($element->chemin);
            }
        }

        return $donnees;
    }

    public function destroy(string $id): Response
    {
        $image = Image::findOrFail($id);
        $image->delete();
        Storage::disk(Image::DISQUE)->delete($image->chemin);

        return response()->noContent();
    }

    protected function liste(): Collection
    {
        return Image::with('lecon.chapitre')->orderBy('lecon_id')->orderBy('id')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'lecon_id' => $element->lecon_id,
            'lecon' => $element->lecon->chapitre->titre.' · '.$element->lecon->titre,
            'description' => $element->description,
            'legende' => $element->legende,
            'code' => $element->code(),
            'largeur' => $element->largeur,
            'hauteur' => $element->hauteur,
            'taille' => $element->taille,
        ];
    }
}
