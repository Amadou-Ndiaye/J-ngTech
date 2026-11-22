<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Étape 5 : quiz, correction automatique et scores. */
class ExercicesTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
    }

    public function test_les_questions_sont_envoyees_sans_les_reponses(): void
    {
        $exercice = $this->exercice($this->chapitre());

        $reponse = $this->getJson("/api/exercices/{$exercice->id}")
            ->assertOk()
            ->assertJsonCount(2, 'data.questions')
            ->assertJsonPath('data.questions.0.choix', ['Faux', 'Vrai', 'Autre']);

        $this->assertStringNotContainsString('bonne_reponse', $reponse->getContent());
        $this->assertStringNotContainsString('Parce que', $reponse->getContent());
    }

    public function test_l_apprenant_fait_un_quiz_et_voit_sa_note(): void
    {
        $exercice = $this->exercice($this->chapitre());

        $this->repondre($exercice, 1)
            ->assertCreated()
            ->assertJsonPath('data.score', 50)
            ->assertJsonPath('data.bonnes', 1)
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.maitrise', 'en_cours')
            ->assertJsonPath('data.corrections.0.correcte', true)
            ->assertJsonPath('data.corrections.1.correcte', false)
            ->assertJsonPath('data.corrections.1.bonne_reponse', 2);

        $this->assertDatabaseHas('tentatives', ['exercice_id' => $exercice->id, 'score' => 50]);
    }

    public function test_une_question_sans_reponse_compte_faux(): void
    {
        $exercice = $this->exercice($this->chapitre());

        $this->postJson("/api/exercices/{$exercice->id}/tentatives", ['reponses' => []])
            ->assertCreated()
            ->assertJsonPath('data.score', 0);
    }

    public function test_corriges_detailles_reserves_au_premium(): void
    {
        $exercice = $this->exercice($this->chapitre());

        $this->repondre($exercice, 2)
            ->assertJsonPath('data.corriges_detailles', false)
            ->assertJsonPath('data.corrections.0.explication', null);

        $this->rendrePremium($this->eleve);
        $this->repondre($exercice, 2)
            ->assertJsonPath('data.corriges_detailles', true)
            ->assertJsonPath('data.corrections.0.explication', 'Parce que.');
    }

    public function test_gratuit_nombre_limite_d_exercices_par_chapitre(): void
    {
        $chapitre = $this->chapitre();
        $this->exercice($chapitre, 1);
        $deuxieme = $this->exercice($chapitre, 2);

        $this->getJson("/api/exercices/{$deuxieme->id}")->assertForbidden()->assertJsonPath('premium', true);
        $this->repondre($deuxieme, 2)->assertForbidden();
        $this->assertDatabaseCount('tentatives', 0);
    }

    public function test_reponses_invalides_refusees(): void
    {
        $exercice = $this->exercice($this->chapitre());

        $this->postJson("/api/exercices/{$exercice->id}/tentatives", ['reponses' => 'tout'])
            ->assertJsonValidationErrors('reponses');
    }
}
