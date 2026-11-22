<?php

namespace App\Http\Requests;

use App\Support\TelephoneSenegal;
use Illuminate\Foundation\Http\FormRequest;

class ConnexionRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $telephone = $this->input('telephone');

        if (is_string($telephone) && $telephone !== '') {
            $this->merge(['telephone' => TelephoneSenegal::normaliser($telephone) ?? $telephone]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'telephone' => ['required', 'string'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'Ce champ est obligatoire.',
        ];
    }
}
