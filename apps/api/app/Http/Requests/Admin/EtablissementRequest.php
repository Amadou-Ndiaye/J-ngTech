<?php

namespace App\Http\Requests\Admin;

use App\Models\Etablissement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EtablissementRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'nom' => [
                'required', 'string', 'max:200',
                Rule::unique('etablissements', 'nom')->ignore($this->route('etablissement')),
            ],
            'sigle' => ['nullable', 'string', 'max:30'],
            'categorie' => ['required', Rule::in(Etablissement::CATEGORIES)],
            'type' => ['required', Rule::in(Etablissement::TYPES)],
            'ville' => ['nullable', 'string', 'max:100'],
        ];
    }
}
