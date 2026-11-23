<?php

namespace Tests\Feature;

use App\Models\QuestionFrequente;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Page publique « Questions fréquentes » et son administration. */
class QuestionsFrequentesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
    }

    public function test_les_questions_de_depart_sont_publiques(): void
    {
        $this->getJson('/api/questions-frequentes')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('data.0.question', 'Qu’est-ce que JàngTech ?')
            ->assertJsonStructure(['data' => [['id', 'question', 'reponse']]]);
    }

    public function test_les_reponses_de_depart_sont_a_jour(): void
    {
        $reponse = fn (string $question) => QuestionFrequente::where('question', $question)->value('reponse');

        // Inscription par téléphone ou e-mail ; prix affichés sur la page « Gratuit et Premium ».
        $this->assertStringContainsString('votre numéro de téléphone ou votre adresse e-mail', $reponse('Comment créer mon compte ?'));
        $this->assertStringContainsString('téléphone ou adresse e-mail', $reponse('Que faites-vous de mes données ?'));
        $this->assertStringContainsString('Le détail et les prix', $reponse('Quelle différence entre Gratuit et Premium ?'));
    }

    public function test_seules_les_questions_publiees_sont_visibles_dans_l_ordre(): void
    {
        QuestionFrequente::query()->delete();
        QuestionFrequente::create(['question' => 'Deuxième', 'reponse' => 'R', 'ordre' => 2, 'publie' => true]);
        QuestionFrequente::create(['question' => 'Première', 'reponse' => 'R', 'ordre' => 1, 'publie' => true]);
        QuestionFrequente::create(['question' => 'Brouillon', 'reponse' => 'R', 'ordre' => 0, 'publie' => false]);

        $this->getJson('/api/questions-frequentes')
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.question', 'Première')
            ->assertJsonPath('data.1.question', 'Deuxième');
    }

    public function test_l_administrateur_ajoute_modifie_et_supprime_une_question(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $id = $this->postJson('/api/admin/questions-frequentes', [
            'question' => 'Puis-je utiliser JàngTech sur ordinateur ?',
            'reponse' => 'Oui.',
            'ordre' => 11,
            'publie' => true,
        ])->assertCreated()->json('data.id');

        $this->putJson("/api/admin/questions-frequentes/{$id}", [
            'question' => 'Puis-je utiliser JàngTech sur ordinateur ?',
            'reponse' => 'Oui, sur téléphone comme sur ordinateur.',
            'ordre' => 11,
            'publie' => false,
        ])->assertOk()->assertJsonPath('data.publie', false);

        $this->getJson('/api/questions-frequentes')->assertJsonCount(10, 'data');

        $this->deleteJson("/api/admin/questions-frequentes/{$id}")->assertNoContent();
        $this->assertNull(QuestionFrequente::find($id));
    }

    public function test_une_question_et_une_reponse_sont_obligatoires(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $this->postJson('/api/admin/questions-frequentes', ['ordre' => 1, 'publie' => true])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['question', 'reponse']);
    }

    public function test_un_apprenant_ne_peut_pas_modifier_les_questions(): void
    {
        $this->actingAs(User::factory()->create());

        $this->postJson('/api/admin/questions-frequentes', [
            'question' => 'Q', 'reponse' => 'R', 'ordre' => 1, 'publie' => true,
        ])->assertForbidden();
    }
}
