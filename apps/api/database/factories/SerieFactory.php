<?php

namespace Database\Factories;

use App\Models\Serie;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Séries fictives, pour les tests uniquement.
 *
 * @extends Factory<Serie>
 */
class SerieFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        $code = 'TEST-'.fake()->unique()->numberBetween(1, 9999);

        return ['code' => $code, 'libelle' => "Série de test {$code}"];
    }
}
