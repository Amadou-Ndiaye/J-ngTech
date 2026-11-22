<?php

namespace App\Http\Controllers\Admin;

use App\Models\Lecon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/** @extends RessourceAdminController<Lecon> */
class LeconAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Lecon::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'chapitre_id' => ['required', 'integer', 'exists:chapitres,id'],
            'titre' => ['required', 'string', 'max:200'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            'contenu' => ['required', 'string', 'max:100000'],
            'video_url' => ['nullable', 'string', 'max:255'],
            ...self::reglesStatut(),
        ];
    }

    /**
     * Règles communes aux leçons et aux exercices : un contenu ne peut être
     * « validé » qu'avec une source de référence vérifiable.
     *
     * @return array<string, mixed>
     */
    public static function reglesStatut(): array
    {
        return [
            'statut' => ['required', Rule::in(Lecon::STATUTS)],
            'source' => ['nullable', 'string', 'max:255', 'required_if:statut,valide'],
            'premium' => ['required', 'boolean'],
            'publie' => ['required', 'boolean'],
        ];
    }

    protected function verifier(array $donnees, ?Model $element): void
    {
        if (! empty($donnees['video_url']) && Lecon::idYoutube($donnees['video_url']) === null) {
            $this->erreur('video_url', 'Collez le lien d’une vidéo YouTube (ex. https://www.youtube.com/watch?v=…).');
        }
    }

    protected function messages(): array
    {
        return ['source.required_if' => 'Indiquez la source de référence : elle est obligatoire pour un contenu validé.'];
    }

    protected function liste(): Collection
    {
        return Lecon::with('chapitre.programme')->orderBy('chapitre_id')->orderBy('ordre')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'chapitre_id' => $element->chapitre_id,
            'chapitre' => $element->chapitre->programme->libelleComplet().' · '.$element->chapitre->titre,
            'titre' => $element->titre,
            'ordre' => $element->ordre,
            'contenu' => $element->contenu,
            'video_url' => $element->video_url,
            'statut' => $element->statut,
            'source' => $element->source,
            'premium' => $element->premium,
            'publie' => $element->publie,
        ];
    }
}
