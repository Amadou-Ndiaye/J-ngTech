<?php

namespace App\Http\Controllers\Admin;

use App\Models\Document;
use App\Models\Lecon;
use App\Models\Sujet;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/**
 * Sujets d'entraînement aux examens (toujours Premium).
 * Énoncé obligatoire, en texte ou en PDF ; corrigé facultatif, en texte et/ou en PDF.
 * Un PDF envoyé à la modification remplace l'ancien.
 *
 * @extends RessourceAdminController<Sujet>
 */
class SujetAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Sujet::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        $pdf = ['nullable', 'file', 'mimes:pdf', 'max:'.Document::TAILLE_MAX_KO];

        return [
            'programme_id' => ['required', 'integer', 'exists:programmes,id'],
            'titre' => ['required', 'string', 'max:200'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            'duree_minutes' => ['nullable', 'integer', 'between:5,600'],
            'enonce' => ['nullable', 'string', 'max:100000'],
            'corrige' => ['nullable', 'string', 'max:100000'],
            'fichier_enonce' => $pdf,
            'fichier_corrige' => $pdf,
            'statut' => ['required', Rule::in(Lecon::STATUTS)],
            'source' => ['nullable', 'string', 'max:255', 'required_if:statut,valide'],
            'publie' => ['required', 'boolean'],
        ];
    }

    protected function messages(): array
    {
        return [
            'source.required_if' => 'Indiquez la source de référence : elle est obligatoire pour un contenu validé.',
            'duree_minutes.between' => 'Indiquez une durée entre 5 et 600 minutes.',
            'fichier_enonce.mimes' => 'Le fichier doit être un PDF.',
            'fichier_corrige.mimes' => 'Le fichier doit être un PDF.',
            'fichier_enonce.max' => 'Le fichier est trop lourd (10 Mo au maximum). Compressez-le avant de l’envoyer.',
            'fichier_corrige.max' => 'Le fichier est trop lourd (10 Mo au maximum). Compressez-le avant de l’envoyer.',
        ];
    }

    protected function verifier(array $donnees, ?Model $element): void
    {
        $texte = trim($donnees['enonce'] ?? '') !== '';
        $pdf = ($donnees['fichier_enonce'] ?? null) instanceof UploadedFile || $element?->enonce_pdf;

        if (! $texte && ! $pdf) {
            $this->erreur('enonce', 'Saisissez l’énoncé ou envoyez-le en PDF.');
        }
    }

    protected function completer(Request $request, array $donnees, ?Model $element): array
    {
        foreach (Sujet::PIECES as $piece) {
            $fichier = $donnees['fichier_'.$piece] ?? null;
            unset($donnees['fichier_'.$piece]);

            if ($fichier instanceof UploadedFile) {
                $donnees[$piece.'_pdf'] = $fichier->store(Sujet::DOSSIER, Sujet::DISQUE);
                $donnees[$piece.'_pdf_taille'] = $fichier->getSize();

                if ($element?->{$piece.'_pdf'}) {
                    Storage::disk(Sujet::DISQUE)->delete($element->{$piece.'_pdf'});
                }
            }
        }

        return $donnees;
    }

    public function destroy(string $id): Response
    {
        $sujet = Sujet::findOrFail($id);
        $sujet->delete();
        Storage::disk(Sujet::DISQUE)->delete(array_filter([$sujet->enonce_pdf, $sujet->corrige_pdf]));

        return response()->noContent();
    }

    protected function liste(): Collection
    {
        return Sujet::with('programme')->orderBy('programme_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'programme_id' => $element->programme_id,
            'programme' => $element->programme->libelleComplet(),
            'titre' => $element->titre,
            'ordre' => $element->ordre,
            'duree_minutes' => $element->duree_minutes,
            'enonce' => $element->enonce,
            'corrige' => $element->corrige,
            'enonce_pdf_taille' => $element->enonce_pdf_taille,
            'corrige_pdf_taille' => $element->corrige_pdf_taille,
            'statut' => $element->statut,
            'source' => $element->source,
            'publie' => $element->publie,
            // Les champs fichier restent vides dans le formulaire : on n'envoie un PDF que pour le remplacer.
            'fichier_enonce' => null,
            'fichier_corrige' => null,
        ];
    }
}
