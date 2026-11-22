<?php

namespace Database\Factories;

use App\Models\Etablissement;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Établissements fictifs, pour les tests uniquement.
 *
 * @extends Factory<Etablissement>
 */
class EtablissementFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'nom' => 'Établissement de test '.fake()->unique()->numberBetween(1, 9999),
            'sigle' => null,
            'categorie' => 'universite',
            'type' => fake()->randomElement(Etablissement::TYPES),
            'ville' => null,
        ];
    }
}
