<?php

namespace App\Http\Requests\Admin;

use App\Models\Cycle;
use App\Models\Niveau;
use App\Models\Programme;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/**
 * Une ligne de programme doit respecter les règles de son cycle :
 * - moyen : ni série, ni filière, ni semestre, ni crédits ;
 * - secondaire : série facultative (vide = commune à toutes les séries) ;
 * - supérieur : filière et semestre obligatoires, crédits facultatifs, pas de série.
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
        ];
    }

    private function verifierReglesDuCycle(Validator $validator): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $cycle = Niveau::with('cycle')->find($this->integer('niveau_id'))->cycle->code;
        $interdit = 'Ce champ ne s\'applique pas à ce niveau.';

        if ($cycle !== Cycle::SECONDAIRE && $this->filled('serie_id')) {
            $validator->errors()->add('serie_id', 'Les séries ne concernent que le lycée.');
        }

        if ($cycle === Cycle::SUPERIEUR) {
            if (! $this->filled('filiere_id')) {
                $validator->errors()->add('filiere_id', 'La filière est obligatoire dans le supérieur.');
            }
            if (! $this->filled('semestre')) {
                $validator->errors()->add('semestre', 'Le semestre est obligatoire dans le supérieur.');
            }

            return;
        }

        foreach (['filiere_id', 'semestre', 'credits'] as $champ) {
            if ($this->filled($champ)) {
                $validator->errors()->add($champ, $interdit);
            }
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
