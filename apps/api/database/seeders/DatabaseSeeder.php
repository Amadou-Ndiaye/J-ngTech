<?php

namespace Database\Seeders;

use App\Models\Niveau;
use App\Models\Parcours;
use App\Models\Serie;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Données de démonstration pour le développement local uniquement.
     * Un compte par parcours pilote. Mot de passe des comptes : motdepasse1
     * Peut être relancé sans créer de doublons.
     */
    public function run(): void
    {
        $this->call([StructureSeeder::class, PiloteSeeder::class]);

        // Étudiante de Licence 1 (contenus généraux, semestre 1).
        $this->demo('Awa', '+221770000001', ['niveau' => 'l1', 'semestre' => 1]);

        // Collégien mineur de 3e.
        $this->demo('Moussa', '+221770000002', ['niveau' => '3e'], mineur: true);

        // Lycéenne de Terminale, série S2.
        $this->demo('Fatou', '+221770000003', [
            'niveau' => 'terminale',
            'serie_id' => Serie::where('code', 'S2')->value('id'),
        ]);
    }

    /** @param  array{niveau: string, serie_id?: int|null, semestre?: int}  $parcours */
    private function demo(string $prenom, string $telephone, array $parcours, bool $mineur = false): void
    {
        $utilisateur = User::updateOrCreate(['telephone' => $telephone], [
            'prenom' => $prenom,
            'nom' => 'Démo',
            'password' => 'motdepasse1',
            'est_mineur' => $mineur,
            'telephone_parent' => $mineur ? '+221770000099' : null,
            'accord_parental_at' => $mineur ? now() : null,
            'cgu_acceptees_at' => now(),
        ]);

        Parcours::updateOrCreate(['user_id' => $utilisateur->id], [
            'niveau_id' => Niveau::where('code', $parcours['niveau'])->value('id'),
            'serie_id' => $parcours['serie_id'] ?? null,
            'filiere_id' => null,
            'semestre' => $parcours['semestre'] ?? null,
        ]);
    }
}
