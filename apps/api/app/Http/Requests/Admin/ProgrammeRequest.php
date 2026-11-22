<?php

namespace App\Http\Requests\Admin;

use App\Models\Cycle;
use App\Models\Niveau;
use App\Models\Programme;
use App\Models\UniteEnseignement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * Une ligne de programme doit respecter les règles de son cycle :
 * - moyen : ni série, ni filière, ni semestre, ni crédits ;
 * - secondaire : série facultative (vide = commune à toutes les séries) ;
 * - supérieur : semestre obligatoire (l'un des 2 du niveau), filière facultative
 *   (vide = contenu général de la discipline), crédits facultatifs, pas de série.
 */
class ProgrammeRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'matiere_id' => ['required', 'integer', 'exists:matieres,id'],
            'niveau_id' => ['required', 'integer', 'exists:niveaux,id'],
            'serie_id' => ['nullable', 'integer', 'exists:series,id'],
            'filiere_id' => ['nullable', 'integer', 'exists:filieres,id'],
            'unite_enseignement_id' => ['nullable', 'integer', 'exists:unites_enseignement,id'],
            'semestre' => ['nullable', 'integer', 'between:1,12'],
            'credits' => ['nullable', 'integer', 'between:1,60'],
        ];
    }

    /** @return array<int, callable> */
    public function after(): array
    {
        return [
            fn (Validator $validator) => $this->verifierReglesDuCycle($validator),
            fn (Validator $validator) => $this->verifierDoublon($validator),
            fn (Validator $validator) => $this->verifierUnite($validator),
        ];
    }

    private function verifierReglesDuCycle(Validator $validator): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $niveau = Niveau::with('cycle')->find($this->integer('niveau_id'));
        $cycle = $niveau->cycle->code;
        $interdit = 'Ce champ ne s\'applique pas à ce niveau.';

        if ($cycle !== Cycle::SECONDAIRE && $this->filled('serie_id')) {
            $validator->errors()->add('serie_id', 'Les séries ne concernent que le lycée.');
        }

        if ($cycle === Cycle::SUPERIEUR) {
            // Filière vide = contenu général de la discipline, pour tous les établissements.
            $semestres = $niveau->semestres();

            if (! $this->filled('semestre')) {
                $validator->errors()->add('semestre', 'Le semestre est obligatoire dans le supérieur.');
            } elseif (! in_array($this->integer('semestre'), $semestres, true)) {
                $validator->errors()->add('semestre', sprintf(
                    'En %s, le semestre est S%s.',
                    $niveau->libelle,
                    implode(' ou S', $semestres),
                ));
            }

            return;
        }

        foreach (['filiere_id', 'unite_enseignement_id', 'semestre', 'credits'] as $champ) {
            if ($this->filled($champ)) {
                $validator->errors()->add($champ, $interdit);
            }
        }
    }

    /**
     * L'UE doit correspondre au module : même niveau, même semestre,
     * et UE commune ou de la même filière.
     */
    private function verifierUnite(Validator $validator): void
    {
        if ($validator->errors()->isNotEmpty() || ! $this->filled('unite_enseignement_id')) {
            return;
        }

        $ue = UniteEnseignement::find($this->integer('unite_enseignement_id'));
        $filiere = $this->filled('filiere_id') ? $this->integer('filiere_id') : null;

        $correspond = $ue->niveau_id === $this->integer('niveau_id')
            && $ue->semestre === $this->integer('semestre')
            && ($ue->filiere_id === null || $ue->filiere_id === $filiere);

        if (! $correspond) {
            $validator->errors()->add(
                'unite_enseignement_id',
                'Cette UE ne correspond pas au niveau, au semestre ou à la filière du module.',
            );
        }
    }

    private function verifierDoublon(Validator $validator): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $existe = Programme::query()
            ->where('matiere_id', $this->integer('matiere_id'))
            ->where('niveau_id', $this->integer('niveau_id'))
            ->where('serie_id', $this->input('serie_id'))
            ->where('filiere_id', $this->input('filiere_id'))
            ->where('semestre', $this->input('semestre'))
            ->when($this->route('programme'), fn ($requete, $programme) => $requete->whereKeyNot($programme->id))
            ->exists();

        if ($existe) {
            $validator->errors()->add('matiere_id', 'Cette matière figure déjà au programme pour ce cas.');
        }
    }
}
