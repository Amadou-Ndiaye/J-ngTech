<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\PrepareLesContacts;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * L'apprenant corrige ses informations (cahier des charges, section 9.D).
 * Mêmes règles qu'à l'inscription. Le statut mineur / majeur n'est pas modifiable ici :
 * pour un mineur, seul le numéro du parent ou tuteur peut être corrigé.
 */
class MesInformationsRequest extends FormRequest
{
    use PrepareLesContacts;

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $moi = $this->user();

        return [
            'prenom' => ['required', 'string', 'max:100'],
            'nom' => ['required', 'string', 'max:100'],
            'telephone' => [
                'required_without:email', 'nullable', 'string', self::FORMAT_TELEPHONE,
                Rule::unique('users', 'telephone')->ignore($moi->id),
            ],
            'email' => [
                'required_without:telephone', 'nullable', 'string', 'max:191', 'email:rfc',
                Rule::unique('users', 'email')->ignore($moi->id),
            ],
            'telephone_parent' => $moi->est_mineur
                ? ['required', 'string', self::FORMAT_TELEPHONE, 'different:telephone']
                : ['prohibited'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...$this->messagesContacts(),
            'telephone_parent.prohibited' => 'Ce champ ne concerne que les mineurs.',
        ];
    }

    /**
     * Le champ absent (téléphone ou e-mail retiré) est vidé en base.
     *
     * @return array<string, mixed>
     */
    public function donnees(): array
    {
        return [
            'telephone' => null,
            'email' => null,
            ...$this->validated(),
        ];
    }
}
