<?php

namespace App\Http\Controllers\Admin;

use App\Models\Cycle;
use App\Models\Niveau;
use App\Models\UniteEnseignement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Unités d'enseignement (UE) du supérieur : niveau, semestre, filière facultative.
 *
 * @extends RessourceAdminController<UniteEnseignement>
 */
class UniteEnseignementController extends RessourceAdminController
{
    protected function modele(): string
    {
        return UniteEnseignement::class;
    }

    protected function regles(Request $request, ?Model $element): array
    {
        return [
            'niveau_id' => ['required', 'integer', 'exists:niveaux,id'],
            'filiere_id' => ['nullable', 'integer', 'exists:filieres,id'],
            'semestre' => ['required', 'integer', 'between:1,12'],
            'code' => ['nullable', 'string', 'max:30'],
            'libelle' => ['required', 'string', 'max:150'],
            'credits' => ['nullable', 'integer', 'between:1,60'],
            'ordre' => ['required', 'integer', 'between:1,99'],
        ];
    }

    protected function verifier(array $donnees, ?Model $element): void
    {
        $niveau = Niveau::with('cycle')->find($donnees['niveau_id']);

        if ($niveau->cycle->code !== Cycle::SUPERIEUR) {
            $this->erreur('niveau_id', 'Les unités d’enseignement ne concernent que le supérieur.');
        }
        if (! in_array($donnees['semestre'], $niveau->semestres(), true)) {
            $this->erreur('semestre', sprintf('En %s, le semestre est S%s.', $niveau->libelle, implode(' ou S', $niveau->semestres())));
        }
        // Déplacer une UE ne doit pas laisser ses modules dans un autre niveau ou semestre.
        if ($element !== null && $element->programmes()->exists()
            && ($element->niveau_id !== $donnees['niveau_id'] || $element->semestre !== $donnees['semestre'])) {
            $this->erreur('niveau_id', 'Cette UE contient des modules : retirez-les avant de changer son niveau ou son semestre.');
        }
    }

    protected function liste(): Collection
    {
        return UniteEnseignement::with(['niveau', 'filiere.etablissement'])
            ->withCount('programmes')
            ->join('niveaux', 'niveaux.id', '=', 'unites_enseignement.niveau_id')
            ->orderBy('niveaux.ordre')
            ->orderBy('unites_enseignement.semestre')
            ->orderBy('unites_enseignement.ordre')
            ->select('unites_enseignement.*')
            ->get();
    }

    protected function presenter(Model $element): array
    {
        $element->loadMissing(['niveau', 'filiere.etablissement'])->loadCount('programmes');
        $etablissement = $element->filiere?->etablissement;

        return [
            'id' => $element->id,
            'niveau_id' => $element->niveau_id,
            'filiere_id' => $element->filiere_id,
            'semestre' => $element->semestre,
            'code' => $element->code,
            'libelle' => $element->libelle,
            'credits' => $element->credits,
            'ordre' => $element->ordre,
            'intitule' => $element->intitule(),
            'niveau' => $element->niveau->libelle,
            'filiere' => $element->filiere
                ? $element->filiere->libelle.' ('.($etablissement->sigle ?: $etablissement->nom).')'
                : null,
            'nombre_modules' => $element->programmes_count,
        ];
    }
}
