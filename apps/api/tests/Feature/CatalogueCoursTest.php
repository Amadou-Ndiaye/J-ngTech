<?php

namespace Tests\Feature;

use App\Models\Reglage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Catalogue public des cours (page « Catalogue »). */
class CatalogueCoursTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    public function test_un_visiteur_voit_tous_les_cours_avec_la_part_gratuite(): void
    {
        $this->preparerEleve();
        Reglage::where('cle', 'lecons_gratuites_par_chapitre')->update(['valeur' => 2]);

        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);
        $this->lecon($chapitre, 3); // au-delà de la limite gratuite
        $this->lecon($chapitre, 4, ['publie' => false]); // non publiée : ignorée

        $autre = $this->chapitre('Fonctions', 2);
        $this->lecon($autre, 1, ['premium' => true]); // marquée Premium
        $this->lecon($autre, 2);
        $this->exercice($chapitre);
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/cours/catalogue')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.matiere', 'Mathématiques')
            ->assertJsonPath('data.0.niveau', '3e')
            ->assertJsonPath('data.0.cycle', 'moyen')
            ->assertJsonPath('data.0.chapitres', 2)
            ->assertJsonPath('data.0.lecons', 5)
            ->assertJsonPath('data.0.lecons_gratuites', 3)
            ->assertJsonPath('data.0.exercices', 1)
            ->assertJsonMissingPath('data.0.contenu');
    }

    public function test_un_cours_sans_lecon_publiee_n_apparait_pas(): void
    {
        $this->preparerEleve();
        $this->lecon($this->chapitre(), 1, ['publie' => false]);
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/cours/catalogue')->assertOk()->assertJsonCount(0, 'data');
    }
}
