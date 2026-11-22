<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FiliereRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'etablissement_id' => ['required', 'integer', 'exists:etablissements,id'],
            'domaine' => ['nullable', 'string', 'max:150'],
            'mention' => ['nullable', 'string', 'max:150'],
            'libelle' => [
                'required', 'string', 'max:200',
                // Même intitulé possible dans deux établissements différents.
                Rule::unique('filieres', 'libelle')
                    ->where('etablissement_id', $this->integer('etablissement_id'))
                    ->ignore($this->route('filiere')),
            ],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['libelle.unique' => 'Cet établissement a déjà une filière avec cet intitulé.'];
    }
}
