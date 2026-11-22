<?php

namespace Database\Factories;

use App\Models\Etablissement;
use App\Models\Filiere;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Filières fictives, pour les tests uniquement.
 *
 * @extends Factory<Filiere>
 */
class FiliereFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'etablissement_id' => Etablissement::factory(),
            'domaine' => null,
            'mention' => null,
            'libelle' => 'Filière de test '.fake()->unique()->numberBetween(1, 9999),
        ];
    }
}
