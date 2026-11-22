<?php

namespace App\Http\Requests;

use App\Support\TelephoneSenegal;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class InscriptionRequest extends FormRequest
{
    /**
     * Avant de valider, on met les numéros au format « +221XXXXXXXXX ».
     * Un numéro invalide est conservé tel quel pour que la règle « regex » le rejette.
     */
    protected function prepareForValidation(): void
    {
        foreach (['telephone', 'telephone_parent'] as $champ) {
            $valeur = $this->input($champ);

            if (is_string($valeur) && $valeur !== '') {
                $this->merge([$champ => TelephoneSenegal::normaliser($valeur) ?? $valeur]);
            }
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $formatTelephone = 'regex:/^\+2217\d{8}$/';

        return [
            'prenom' => ['required', 'string', 'max:100'],
            'nom' => ['required', 'string', 'max:100'],
            'telephone' => ['required', 'string', $formatTelephone, 'unique:users,telephone'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
            'est_mineur' => ['required', 'boolean'],
            'telephone_parent' => [
                'exclude_unless:est_mineur,true,1',
                'required',
                'string',
                $formatTelephone,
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
            'required' => 'Ce champ est obligatoire.',
            'max' => 'Ce champ ne doit pas dépasser :max caractères.',
            'telephone.regex' => 'Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).',
            'telephone.unique' => 'Un compte existe déjà avec ce numéro.',
            'telephone_parent.regex' => 'Saisissez un numéro mobile sénégalais valide (ex. 77 123 45 67).',
            'telephone_parent.different' => 'Le numéro du parent doit être différent du vôtre.',
            'password.confirmed' => 'Les deux mots de passe ne correspondent pas.',
            'password.min' => 'Le mot de passe doit contenir au moins 8 caractères.',
            'password.letters' => 'Le mot de passe doit contenir au moins une lettre.',
            'password.numbers' => 'Le mot de passe doit contenir au moins un chiffre.',
            'accord_parental.accepted' => "L'accord d'un parent ou tuteur est obligatoire pour un mineur.",
            'cgu_acceptees.accepted' => "Vous devez accepter les conditions d'utilisation.",
        ];
    }
}
