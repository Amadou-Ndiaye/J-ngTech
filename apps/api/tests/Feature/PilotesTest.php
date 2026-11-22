<?php

namespace Tests\Feature;

use App\Models\Lecon;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Étape 8 : un collégien, un lycéen et un étudiant ont chacun un parcours utilisable. */
class PilotesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
        $this->seed(DatabaseSeeder::class);
    }

    /** @return array<string, array{string, string}> */
    public static function apprenantsPilotes(): array
    {
        return [
            'collégien de 3e' => ['+221770000002', 'Mathématiques'],
            'lycéenne de Terminale S2' => ['+221770000003', 'Mathématiques'],
            'étudiante de Licence 1' => ['+221770000001', 'Algèbre linéaire'],
        ];
    }

    #[DataProvider('apprenantsPilotes')]
    public function test_chaque_parcours_pilote_est_utilisable(string $telephone, string $matiere): void
    {
        $this->actingAs(User::firstWhere('telephone', $telephone));

        $catalogue = $this->getJson('/api/catalogue')->assertOk()
            ->assertJsonPath('data.matieres.0.libelle', $matiere)
            ->assertJsonPath('data.matieres.0.nombre_chapitres', 2);

        $page = $this->getJson('/api/matieres/'.$catalogue->json('data.matieres.0.id'))->assertOk();
        $lecon = $page->json('data.chapitres.0.lecons.0');
        $exercice = $page->json('data.chapitres.0.exercices.0');

        $this->getJson("/api/lecons/{$lecon['id']}")->assertOk()->assertJsonPath('data.statut', 'demonstration');
        $this->getJson("/api/exercices/{$exercice['id']}")->assertOk();
        $this->postJson("/api/exercices/{$exercice['id']}/tentatives", ['reponses' => []])
            ->assertCreated()
            ->assertJsonPath('data.score', 0);

        // Après ce quiz raté, une recommandation « Revoir… » apparaît.
        $this->assertContains('revoir_chapitre', array_column($this->getJson('/api/catalogue')->json('data.recommandations'), 'type'));
    }

    public function test_aucun_contenu_pilote_n_est_presente_comme_valide(): void
    {
        $this->assertSame(0, Lecon::where('statut', '!=', 'demonstration')->count());
        $this->assertSame(0, Lecon::whereNotNull('source')->count());
    }

    public function test_le_pre_remplissage_peut_etre_relance_sans_doublons(): void
    {
        $avant = [Lecon::count(), User::count()];

        $this->seed(DatabaseSeeder::class);

        $this->assertSame($avant, [Lecon::count(), User::count()]);
    }
}
