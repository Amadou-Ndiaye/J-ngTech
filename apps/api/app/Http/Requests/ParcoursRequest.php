<?php

namespace App\Http\Requests;

use App\Models\Cycle;
use App\Models\Niveau;
use App\Support\AnneeScolaire;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Parcours choisi par l'apprenant :
 * - moyen : le niveau seul ;
 * - lycée : le niveau et la série (obligatoire) ;
 * - supérieur : le niveau, le semestre (l'un des 2 du niveau) et la filière,
 *   ou aucune filière si son établissement ou sa filière n'est pas dans la liste.
 */
class ParcoursRequest extends FormRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'niveau_id' => ['required', 'integer', 'exists:niveaux,id'],
            'serie_id' => ['nullable', 'integer', 'exists:series,id'],
            'filiere_id' => ['nullable', 'integer', 'exists:filieres,id'],
            'semestre' => ['nullable', 'integer'],
            // Facultative : l'année en cours par défaut.
            'annee_scolaire' => ['nullable', 'string', Rule::in(AnneeScolaire::choixPossibles())],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['annee_scolaire.in' => 'Choisissez l’une des années proposées.'];
    }

    /** @return array<int, callable> */
    public function after(): array
    {
        return [fn (Validator $validator) => $this->verifierReglesDuCycle($validator)];
    }

    private function verifierReglesDuCycle(Validator $validator): void
    {
        if ($validator->errors()->isNotEmpty()) {
            return;
        }

        $niveau = Niveau::with('cycle')->find($this->integer('niveau_id'));
        $cycle = $niveau->cycle->code;
        $interdit = 'Ce champ ne s\'applique pas à votre niveau.';

        if ($cycle === Cycle::SECONDAIRE) {
            if (! $this->filled('serie_id')) {
                $validator->errors()->add('serie_id', 'Choisissez votre série.');
            }
        } elseif ($this->filled('serie_id')) {
            $validator->errors()->add('serie_id', $interdit);
        }

        if ($cycle === Cycle::SUPERIEUR) {
            if (! in_array($this->integer('semestre'), $niveau->semestres(), true)) {
                $validator->errors()->add('semestre', 'Choisissez l\'un des semestres de votre niveau.');
            }

            return;
        }

        foreach (['filiere_id', 'semestre'] as $champ) {
            if ($this->filled($champ)) {
                $validator->errors()->add($champ, $interdit);
            }
        }
    }

    /** Valeurs à enregistrer (les champs absents sont remis à vide). */
    public function parcours(): array
    {
        return [
            'niveau_id' => $this->integer('niveau_id'),
            'serie_id' => $this->filled('serie_id') ? $this->integer('serie_id') : null,
            'filiere_id' => $this->filled('filiere_id') ? $this->integer('filiere_id') : null,
            'semestre' => $this->filled('semestre') ? $this->integer('semestre') : null,
            'annee_scolaire' => $this->filled('annee_scolaire')
                ? $this->string('annee_scolaire')->toString()
                : AnneeScolaire::courante(),
        ];
    }
}
