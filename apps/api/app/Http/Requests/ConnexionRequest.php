<?php

namespace App\Http\Requests;

use App\Support\TelephoneSenegal;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Connexion avec un seul champ « identifiant » : numéro de téléphone ou adresse e-mail.
 */
class ConnexionRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'identifiant' => ['required', 'string', 'max:191'],
            'password' => ['required', 'string'],
            // Case « Rester connecté » (cookie « se souvenir de moi »).
            'rester_connecte' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Identifiants à essayer : [colonne => valeur, 'password' => …].
     *
     * @return array<string, string>
     */
    public function identifiants(): array
    {
        $saisie = trim($this->string('identifiant'));

        $critere = str_contains($saisie, '@')
            ? ['email' => mb_strtolower($saisie)]
            : ['telephone' => TelephoneSenegal::normaliser($saisie) ?? $saisie];

        return [...$critere, 'password' => $this->string('password')->toString()];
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
