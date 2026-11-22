<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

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
            'ordre' => ['required', 'integer', 'between:1,50'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['code.regex' => 'Le code ne peut contenir que des minuscules, chiffres et tirets.'];
    }
}
