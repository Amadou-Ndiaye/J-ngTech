<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\PrepareLesContacts;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class InscriptionRequest extends FormRequest
{
    use PrepareLesContacts;

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'prenom' => ['required', 'string', 'max:100'],
            'nom' => ['required', 'string', 'max:100'],
            // Téléphone OU e-mail (ou les deux) : au moins l'un des deux sert à se connecter.
            'telephone' => ['required_without:email', 'nullable', 'string', self::FORMAT_TELEPHONE, 'unique:users,telephone'],
            'email' => ['required_without:telephone', 'nullable', 'string', 'max:191', 'email:rfc', 'unique:users,email'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
            'est_mineur' => ['required', 'boolean'],
            'telephone_parent' => [
                'exclude_unless:est_mineur,true,1',
                'required',
                'string',
                self::FORMAT_TELEPHONE,
                'different:telephone',
            ],
            'accord_parental' => ['exclude_unless:est_mineur,true,1', 'accepted'],
            'cgu_acceptees' => ['accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...$this->messagesContacts(),
            ...MotDePasseRequest::MESSAGES_MOT_DE_PASSE,
            'accord_parental.accepted' => "L'accord d'un parent ou tuteur est obligatoire pour un mineur.",
            'cgu_acceptees.accepted' => "Vous devez accepter les conditions d'utilisation.",
        ];
    }
}
