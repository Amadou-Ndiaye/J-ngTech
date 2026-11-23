<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/** Changement du mot de passe par l'apprenant, avec son mot de passe actuel. */
class MotDePasseRequest extends FormRequest
{
    /** Mêmes exigences et messages qu'à l'inscription. */
    public const MESSAGES_MOT_DE_PASSE = [
        'password.confirmed' => 'Les deux mots de passe ne correspondent pas.',
        'password.min' => 'Le mot de passe doit contenir au moins 8 caractères.',
        'password.letters' => 'Le mot de passe doit contenir au moins une lettre.',
        'password.numbers' => 'Le mot de passe doit contenir au moins un chiffre.',
    ];

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'mot_de_passe_actuel' => ['required', 'string', 'current_password:web'],
            'password' => [
                'required', 'string', 'confirmed', Password::min(8)->letters()->numbers(),
                'different:mot_de_passe_actuel',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'Ce champ est obligatoire.',
            'mot_de_passe_actuel.current_password' => 'Mot de passe actuel incorrect.',
            'password.different' => 'Choisissez un mot de passe différent de l’actuel.',
            ...self::MESSAGES_MOT_DE_PASSE,
        ];
    }
}
