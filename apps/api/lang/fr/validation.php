<?php

/*
 * Messages de validation en français (APP_LOCALE=fr).
 * Seules les règles utilisées par JàngTech sont traduites ;
 * les autres retombent sur l'anglais de Laravel.
 */
return [
    'accepted' => 'Le champ :attribute doit être accepté.',
    'between' => [
        'numeric' => 'Le champ :attribute doit être compris entre :min et :max.',
    ],
    'boolean' => 'Le champ :attribute doit être vrai ou faux.',
    'confirmed' => 'La confirmation du champ :attribute ne correspond pas.',
    'different' => 'Les champs :attribute et :other doivent être différents.',
    'exists' => 'La valeur choisie pour :attribute n\'existe pas.',
    'in' => 'La valeur choisie pour :attribute n\'est pas valide.',
    'integer' => 'Le champ :attribute doit être un nombre entier.',
    'max' => [
        'numeric' => 'Le champ :attribute ne doit pas dépasser :max.',
        'string' => 'Le champ :attribute ne doit pas dépasser :max caractères.',
    ],
    'min' => [
        'numeric' => 'Le champ :attribute doit être au moins égal à :min.',
        'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
    ],
    'prohibited' => 'Le champ :attribute ne doit pas être renseigné.',
    'regex' => 'Le format du champ :attribute n\'est pas valide.',
    'required' => 'Le champ :attribute est obligatoire.',
    'string' => 'Le champ :attribute doit être un texte.',
    'unique' => 'Cette valeur de :attribute est déjà utilisée.',

    'attributes' => [
        'code' => 'code',
        'libelle' => 'intitulé',
        'ordre' => 'ordre',
        'cycle_id' => 'cycle',
        'nom' => 'nom',
        'sigle' => 'sigle',
        'type' => 'type',
        'ville' => 'ville',
        'etablissement_id' => 'établissement',
        'domaine' => 'domaine',
        'mention' => 'mention',
        'matiere_id' => 'matière',
        'niveau_id' => 'niveau',
        'serie_id' => 'série',
        'filiere_id' => 'filière',
        'semestre' => 'semestre',
        'credits' => 'crédits',
        'premier_semestre' => 'premier semestre',
        'telephone' => 'téléphone',
        'password' => 'mot de passe',
        'prenom' => 'prénom',
    ],
];
