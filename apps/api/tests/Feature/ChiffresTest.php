<?php

namespace Tests\Feature;

use App\Models\Niveau;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Chiffres clés de la page d'accueil. */
class ChiffresTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    public function test_un_visiteur_voit_les_chiffres_cles(): void
    {
        $this->preparerEleve();
        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);
        $this->exercice($chapitre);

        // Un visiteur non connecté y a accès.
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/chiffres')
            ->assertOk()
            ->assertExactJson(['data' => [
                'niveaux' => Niveau::count(),
                'matieres' => 1,
                'lecons' => 2,
                'exercices' => 1,
            ]]);
    }

    public function test_les_contenus_non_publies_ne_sont_pas_comptes(): void
    {
        $this->preparerEleve();
        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2, ['publie' => false]);
        $this->exercice($chapitre, 1, ['publie' => false]);

        $this->getJson('/api/chiffres')
            ->assertOk()
            ->assertJsonPath('data.lecons', 1)
            ->assertJsonPath('data.exercices', 0);
    }
}
