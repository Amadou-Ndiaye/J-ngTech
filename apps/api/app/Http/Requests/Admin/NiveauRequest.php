<?php

namespace App\Http\Requests\Admin;

use App\Models\Cycle;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class NiveauRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'cycle_id' => ['required', 'integer', 'exists:cycles,id'],
            'code' => [
                'required', 'string', 'max:30', 'regex:/^[a-z0-9-]+$/',
                Rule::unique('niveaux', 'code')->ignore($this->route('niveau')),
            ],
            'libelle' => ['required', 'string', 'max:100'],
            'diplome' => ['nullable', 'string', 'max:60'],
            'ordre' => ['required', 'integer', 'between:1,50'],
            'premier_semestre' => ['nullable', 'integer', 'between:1,11'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['code.regex' => 'Le code ne peut contenir que des minuscules, chiffres et tirets.'];
    }

    /**
     * Le premier semestre n'existe que dans le supérieur, où il est obligatoire.
     *
     * @return array<int, callable>
     */
    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $estSuperieur = Cycle::find($this->integer('cycle_id'))->code === Cycle::SUPERIEUR;

            if ($estSuperieur && ! $this->filled('premier_semestre')) {
                $validator->errors()->add('premier_semestre', 'Le premier semestre est obligatoire dans le supérieur.');
            }
            if (! $estSuperieur && $this->filled('premier_semestre')) {
                $validator->errors()->add('premier_semestre', 'Les semestres ne concernent que le supérieur.');
            }
            if (! $estSuperieur && $this->filled('diplome')) {
                $validator->errors()->add('diplome', 'Le diplôme ne concerne que le supérieur.');
            }
        }];
    }
}
