<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Fabrique des utilisateurs fictifs pour les tests et les données de démonstration.
 *
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * Mot de passe commun aux utilisateurs fabriqués (haché une seule fois).
     */
    protected static ?string $password;

    /**
     * Par défaut : un apprenant majeur.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'prenom' => fake()->firstName(),
            'nom' => fake()->lastName(),
            'telephone' => '+2217'.fake()->unique()->numerify('########'),
            'password' => static::$password ??= Hash::make('motdepasse1'),
            'est_mineur' => false,
            'telephone_parent' => null,
            'accord_parental_at' => null,
            'cgu_acceptees_at' => now(),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Un apprenant mineur, avec le téléphone et l'accord d'un parent.
     */
    public function mineur(): static
    {
        return $this->state(fn () => [
            'est_mineur' => true,
            'telephone_parent' => '+2217'.fake()->unique()->numerify('########'),
            'accord_parental_at' => now(),
        ]);
    }

    /**
     * L'administrateur de la plateforme.
     */
    public function admin(): static
    {
        return $this->state(fn () => ['role' => User::ROLE_ADMIN]);
    }
}
