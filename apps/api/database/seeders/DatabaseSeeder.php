<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Données de démonstration pour le développement local uniquement.
     * Mot de passe des comptes : motdepasse1
     */
    public function run(): void
    {
        $this->call(StructureSeeder::class);

        User::factory()->create([
            'prenom' => 'Awa',
            'nom' => 'Démo',
            'telephone' => '+221770000001',
        ]);

        User::factory()->mineur()->create([
            'prenom' => 'Moussa',
            'nom' => 'Démo',
            'telephone' => '+221770000002',
        ]);
    }
}
