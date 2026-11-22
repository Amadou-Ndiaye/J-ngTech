<?php

namespace App\Http\Requests;

use App\Support\TelephoneSenegal;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class InscriptionRequest extends FormRequest
{
    /**
     * Avant de valider, on met les numéros au format « +221XXXXXXXXX » et l'e-mail en minuscules.
     * Un numéro invalide est conservé tel quel pour que la règle « regex » le rejette.
     * Un champ vide est retiré : l'apprenant s'inscrit avec l'un OU l'autre.
     */
    protected function prepareForValidation(): void
    {
        $email = $this->input('email');

        if (is_string($email)) {
            $email = mb_strtolower(trim($email));
            $email === '' ? $this->request->remove('email') : $this->merge(['email' => $email]);
        }
        if ($this->input('telephone') === '') {
            $this->request->remove('telephone');
        }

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
            // Téléphone OU e-mail (ou les deux) : au moins l'un des deux sert à se connecter.
            'telephone' => ['required_without:email', 'nullable', 'string', $formatTelephone, 'unique:users,telephone'],
            'email' => ['required_without:telephone', 'nullable', 'string', 'max:191', 'email:rfc', 'unique:users,email'],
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
            'telephone.required_without' => 'Saisissez votre numéro de téléphone ou votre adresse e-mail.',
            'email.required_without' => 'Saisissez votre adresse e-mail ou votre numéro de téléphone.',
            'email.email' => 'Saisissez une adresse e-mail valide (ex. awa@exemple.com).',
            'email.unique' => 'Un compte existe déjà avec cette adresse e-mail.',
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
