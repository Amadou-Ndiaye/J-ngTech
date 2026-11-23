<?php

namespace App\Http\Requests\Concerns;

use App\Support\TelephoneSenegal;

/**
 * Avant de valider : numéros au format « +221XXXXXXXXX », e-mail en minuscules.
 * Un numéro invalide est conservé tel quel pour que la règle « regex » le rejette.
 * Un téléphone ou un e-mail vide est retiré : le compte utilise l'un OU l'autre.
 */
trait PrepareLesContacts
{
    public const FORMAT_TELEPHONE = 'regex:/^\+2217\d{8}$/';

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

    /** Messages communs aux champs de contact. @return array<string, string> */
    protected function messagesContacts(): array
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
        ];
    }
}
