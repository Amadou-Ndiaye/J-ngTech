<?php

namespace Tests\Feature;

use App\Models\Reglage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Fiche publique d'un cours (plan, sans contenu). */
class FicheCoursTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    public function test_un_visiteur_voit_le_plan_du_cours_avec_la_part_gratuite(): void
    {
        $this->preparerEleve();
        Reglage::where('cle', 'lecons_gratuites_par_chapitre')->update(['valeur' => 2]);
        Reglage::where('cle', 'exercices_gratuits_par_chapitre')->update(['valeur' => 1]);

        $chapitre = $this->chapitre('Équations', 1);
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2, ['premium' => true]);
        $this->lecon($chapitre, 3);
        $this->lecon($chapitre, 4, ['publie' => false]);
        $this->exercice($chapitre, 1);
        $this->exercice($chapitre, 2);
        $this->chapitre('Vide', 2); // sans contenu publié : n'apparaît pas
        $this->app['auth']->forgetGuards();

        $reponse = $this->getJson("/api/cours/{$this->maths3e->id}")
            ->assertOk()
            ->assertJsonPath('data.matiere', 'Mathématiques')
            ->assertJsonPath('data.niveau', '3e')
            ->assertJsonPath('data.chapitres', 1)
            ->assertJsonPath('data.lecons', 3)
            ->assertJsonPath('data.lecons_gratuites', 1)
            ->assertJsonPath('data.exercices', 2)
            ->assertJsonPath('data.plan.0.titre', 'Équations')
            ->assertJsonPath('data.plan.0.lecons.0', ['titre' => 'Leçon 1', 'gratuit' => true])
            ->assertJsonPath('data.plan.0.lecons.1', ['titre' => 'Leçon 2', 'gratuit' => false])
            ->assertJsonPath('data.plan.0.lecons.2', ['titre' => 'Leçon 3', 'gratuit' => false])
            ->assertJsonPath('data.plan.0.exercices.0.gratuit', true)
            ->assertJsonPath('data.plan.0.exercices.1.gratuit', false);

        // Aucun contenu de leçon ni de question dans la réponse.
        $this->assertStringNotContainsString('formule', $reponse->getContent());
        $this->assertStringNotContainsString('Question 1', $reponse->getContent());
    }

    public function test_un_cours_sans_lecon_publiee_est_introuvable(): void
    {
        $this->preparerEleve();
        $this->lecon($this->chapitre(), 1, ['publie' => false]);
        $this->app['auth']->forgetGuards();

        $this->getJson("/api/cours/{$this->maths3e->id}")->assertNotFound();
        $this->getJson('/api/cours/999999')->assertNotFound();
    }
}
