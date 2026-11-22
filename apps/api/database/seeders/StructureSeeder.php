<?php

namespace Database\Seeders;

use App\Models\Cycle;
use App\Models\Niveau;
use Illuminate\Database\Seeder;

/**
 * Données de référence indispensables : les 3 cycles et les niveaux standard.
 *
 * Seuls des faits non discutables sont pré-remplis. Les séries, établissements,
 * filières et matières sont saisis par l'administrateur.
 * Peut être relancé sans créer de doublons.
 */
class StructureSeeder extends Seeder
{
    /** @var array<string, array{libelle: string, ordre: int, niveaux: array<string, string>}> */
    private const STRUCTURE = [
        Cycle::MOYEN => [
            'libelle' => 'Enseignement moyen',
            'ordre' => 1,
            'niveaux' => ['6e' => '6e', '5e' => '5e', '4e' => '4e', '3e' => '3e'],
        ],
        Cycle::SECONDAIRE => [
            'libelle' => 'Enseignement secondaire',
            'ordre' => 2,
            'niveaux' => ['seconde' => 'Seconde', 'premiere' => 'Première', 'terminale' => 'Terminale'],
        ],
        Cycle::SUPERIEUR => [
            'libelle' => 'Enseignement supérieur',
            'ordre' => 3,
            'niveaux' => [
                'l1' => 'Licence 1',
                'l2' => 'Licence 2',
                'l3' => 'Licence 3',
                'm1' => 'Master 1',
                'm2' => 'Master 2',
            ],
        ],
    ];

    public function run(): void
    {
        foreach (self::STRUCTURE as $codeCycle => $donnees) {
            $cycle = Cycle::updateOrCreate(
                ['code' => $codeCycle],
                ['libelle' => $donnees['libelle'], 'ordre' => $donnees['ordre']],
            );

            $ordre = 1;
            foreach ($donnees['niveaux'] as $code => $libelle) {
                Niveau::updateOrCreate(
                    ['code' => $code],
                    [
                        'cycle_id' => $cycle->id,
                        'libelle' => $libelle,
                        // Supérieur : l1-l3 → Licence, m1-m2 → Master.
                        'diplome' => match ($code[0] ?? '') {
                            'l' => $codeCycle === Cycle::SUPERIEUR ? 'Licence' : null,
                            'm' => $codeCycle === Cycle::SUPERIEUR ? 'Master' : null,
                            default => null,
                        },
                        'ordre' => $ordre,
                        // Supérieur, numérotation LMD : L1 = S1-S2, L2 = S3-S4… M2 = S9-S10.
                        'premier_semestre' => $codeCycle === Cycle::SUPERIEUR ? 2 * $ordre - 1 : null,
                    ],
                );
                $ordre++;
            }
        }
    }
}
