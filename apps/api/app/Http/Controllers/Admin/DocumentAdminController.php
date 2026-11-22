<?php

namespace App\Http\Controllers\Admin;

use App\Models\Document;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;

/**
 * Documents PDF des leçons.
 * Le fichier est obligatoire à l'ajout ; à la modification, il remplace l'ancien s'il est envoyé.
 *
 * @extends RessourceAdminController<Document>
 */
class DocumentAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Document::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'lecon_id' => ['required', 'integer', 'exists:lecons,id'],
            'titre' => ['required', 'string', 'max:200'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            'fichier' => [
                $element ? 'nullable' : 'required',
                'file',
                'mimes:pdf',
                'max:'.Document::TAILLE_MAX_KO,
            ],
        ];
    }

    protected function messages(): array
    {
        return [
            'fichier.required' => 'Choisissez le fichier PDF à envoyer.',
            'fichier.mimes' => 'Le fichier doit être un PDF.',
            'fichier.max' => 'Le fichier est trop lourd (10 Mo au maximum). Compressez-le avant de l’envoyer.',
            'fichier.uploaded' => 'L’envoi du fichier a échoué (fichier trop lourd ?). Réessayez.',
        ];
    }

    protected function completer(Request $request, array $donnees, ?Model $element): array
    {
        $fichier = $donnees['fichier'] ?? null;
        unset($donnees['fichier']);

        if ($fichier instanceof UploadedFile) {
            $donnees['chemin'] = $fichier->store(Document::DOSSIER, Document::DISQUE);
            $donnees['taille'] = $fichier->getSize();

            // L'ancien fichier est remplacé : on le supprime.
            if ($element) {
                Storage::disk(Document::DISQUE)->delete($element->chemin);
            }
        }

        return $donnees;
    }

    public function destroy(string $id): Response
    {
        $document = Document::findOrFail($id);
        $document->delete();
        Storage::disk(Document::DISQUE)->delete($document->chemin);

        return response()->noContent();
    }

    protected function liste(): Collection
    {
        return Document::with('lecon.chapitre')->orderBy('lecon_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'lecon_id' => $element->lecon_id,
            'lecon' => $element->lecon->chapitre->titre.' · '.$element->lecon->titre,
            'titre' => $element->titre,
            'ordre' => $element->ordre,
            'taille' => $element->taille,
        ];
    }
}
