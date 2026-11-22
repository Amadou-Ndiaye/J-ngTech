<?php

namespace App\Http\Controllers\Admin;

use App\Models\Temoignage;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Témoignages d'élèves.
 * Publication refusée sans l'accord de la personne, et sans celui d'un parent pour un mineur.
 *
 * @extends RessourceAdminController<Temoignage>
 */
class TemoignageAdminController extends RessourceAdminController
{
    protected function modele(): string
    {
        return Temoignage::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'prenom' => ['required', 'string', 'max:40'],
            'classe' => ['required', 'string', 'max:60'],
            'texte' => ['required', 'string', 'max:500'],
            'ordre' => ['required', 'integer', 'between:1,500'],
            'est_mineur' => ['required', 'boolean'],
            'accord_personne' => ['required', 'boolean'],
            // Masquée dans le formulaire pour un majeur : elle arrive alors vide.
            'accord_parental' => ['nullable', 'boolean'],
            'publie' => ['required', 'boolean'],
        ];
    }

    protected function verifier(array $donnees, ?Model $element): void
    {
        if (! $donnees['publie']) {
            return;
        }
        if (! $donnees['accord_personne']) {
            $this->erreur('publie', 'Publication impossible : cochez d’abord l’accord écrit de la personne.');
        }
        if ($donnees['est_mineur'] && ! $donnees['accord_parental']) {
            $this->erreur('publie', 'Publication impossible : pour un mineur, l’accord écrit d’un parent ou tuteur est obligatoire.');
        }
    }

    protected function completer(Request $request, array $donnees, ?Model $element): array
    {
        $donnees['accord_parental'] = $donnees['est_mineur'] && ($donnees['accord_parental'] ?? false);

        return $donnees;
    }

    protected function liste(): Collection
    {
        return Temoignage::orderBy('ordre')->orderBy('id')->get();
    }

    protected function presenter(Model $element): array
    {
        return [
            'id' => $element->id,
            'prenom' => $element->prenom,
            'classe' => $element->classe,
            'texte' => $element->texte,
            'ordre' => $element->ordre,
            'est_mineur' => $element->est_mineur,
            'accord_personne' => $element->accord_personne,
            'accord_parental' => $element->accord_parental,
            'publie' => $element->publie,
        ];
    }
}
