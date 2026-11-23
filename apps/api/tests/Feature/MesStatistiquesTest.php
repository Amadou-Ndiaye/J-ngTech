<?php

namespace Tests\Feature;

use App\Models\Lecture;
use App\Models\Tentative;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Statistiques de progression détaillées : réservées au Premium (cahier des charges, 7.B). */
class MesStatistiquesTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
    }

    public function test_un_compte_gratuit_est_invite_a_passer_au_premium(): void
    {
        $this->getJson('/api/moi/statistiques')
            ->assertForbidden()
            ->assertJsonPath('premium', true)
            ->assertJsonMissingPath('data');
    }

    public function test_sans_activite_les_chiffres_sont_a_zero(): void
    {
        $this->rendrePremium($this->eleve);
        $this->lecon($this->chapitre());

        $this->getJson('/api/moi/statistiques')
            ->assertOk()
            ->assertJsonPath('data.resume', [
                'lecons_terminees' => 0,
                'quiz_faits' => 0,
                'essais' => 0,
                'score_moyen' => null,
                'jours_actifs_30' => 0,
            ])
            ->assertJsonCount(8, 'data.semaines')
            ->assertJsonPath('data.matieres.0.libelle', 'Mathématiques')
            ->assertJsonPath('data.matieres.0.nombre_lecons', 1)
            ->assertJsonPath('data.matieres.0.chapitres.non_commence', 1)
            ->assertJsonPath('data.evolution', []);
    }

    public function test_resume_matieres_semaines_et_evolution(): void
    {
        Carbon::setTestNow('2026-11-25 10:00:00'); // un mercredi
        $this->rendrePremium($this->eleve);
        $equations = $this->chapitre('Équations', 1);
        $fonctions = $this->chapitre('Fonctions', 2);
        $lecon = $this->lecon($equations);
        $this->lecon($equations, 2);
        $quiz1 = $this->exercice($equations);
        $quiz2 = $this->exercice($fonctions);

        Lecture::create(['user_id' => $this->eleve->id, 'lecon_id' => $lecon->id, 'terminee_at' => now()->subWeek()]);
        $this->repondre($quiz1, 0)->assertCreated(); // 0 %
        $this->repondre($quiz1, 2)->assertCreated(); // 100 %
        $this->repondre($quiz2, 1)->assertCreated(); // 50 %
        Tentative::where('exercice_id', $quiz2->id)->update(['created_at' => now()->subWeeks(3)]);

        $reponse = $this->getJson('/api/moi/statistiques')->assertOk();

        $reponse->assertJsonPath('data.resume', [
            'lecons_terminees' => 1,
            'quiz_faits' => 2,
            'essais' => 3,
            'score_moyen' => 75,
            'jours_actifs_30' => 3,
        ]);

        // Semaine en cours : 2 essais ; il y a une semaine : 1 leçon ; il y a trois semaines : 1 essai.
        $semaines = collect($reponse->json('data.semaines'));
        $this->assertSame(['debut' => '2026-11-23', 'lecons' => 0, 'essais' => 2], $semaines->last());
        $this->assertSame(['debut' => '2026-11-16', 'lecons' => 1, 'essais' => 0], $semaines->get(6));
        $this->assertSame(['debut' => '2026-11-02', 'lecons' => 0, 'essais' => 1], $semaines->get(4));

        $reponse->assertJsonPath('data.matieres.0.lecons_terminees', 1)
            ->assertJsonPath('data.matieres.0.nombre_lecons', 2)
            ->assertJsonPath('data.matieres.0.quiz_faits', 2)
            ->assertJsonPath('data.matieres.0.nombre_quiz', 2)
            ->assertJsonPath('data.matieres.0.chapitres', [
                'maitrise' => 1,
                'en_cours' => 1,
                'a_revoir' => 0,
                'non_commence' => 0,
            ]);

        // Seul le quiz fait deux fois a une évolution.
        $reponse->assertJsonPath('data.evolution', [[
            'exercice_id' => $quiz1->id,
            'titre' => 'Quiz 1',
            'essais' => 2,
            'premier' => 0,
            'dernier' => 100,
            'meilleur' => 100,
        ]]);
    }
}
