<?php

namespace Database\Factories;

use App\Models\Matiere;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Matières fictives, pour les tests uniquement.
 *
 * @extends Factory<Matiere>
 */
class MatiereFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return ['libelle' => 'Matière de test '.fake()->unique()->numberBetween(1, 9999)];
    }
}
