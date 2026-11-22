<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MatiereRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'libelle' => [
                'required', 'string', 'max:150',
                Rule::unique('matieres', 'libelle')->ignore($this->route('matiere')),
            ],
        ];
    }
}
