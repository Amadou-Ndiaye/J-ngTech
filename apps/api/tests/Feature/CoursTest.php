<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Vitrine des cours sur la page d'accueil. */
class CoursTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    public function test_un_visiteur_voit_les_cours_avec_des_lecons_publiees(): void
    {
        $this->preparerEleve();
        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);
        $this->lecon($chapitre, 3, ['publie' => false]);
        $this->exercice($chapitre);
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/cours')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.matiere', 'Mathématiques')
            ->assertJsonPath('data.0.cycle', 'moyen')
            ->assertJsonPath('data.0.chapitres', 1)
            ->assertJsonPath('data.0.lecons', 2)
            ->assertJsonPath('data.0.exercices', 1);
    }

    public function test_un_cours_sans_lecon_publiee_n_apparait_pas(): void
    {
        $this->preparerEleve();
        $this->lecon($this->chapitre(), 1, ['publie' => false]);

        $this->getJson('/api/cours')->assertOk()->assertJsonCount(0, 'data');
    }
}
