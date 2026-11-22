<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Database\Seeders\StructureSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccesAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
        $this->seed(StructureSeeder::class);
    }

    public function test_un_visiteur_est_refuse(): void
    {
        $this->getJson('/api/admin/cycles')->assertUnauthorized();
    }

    public function test_un_apprenant_est_refuse(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson('/api/admin/matieres')
            ->assertForbidden()
            ->assertJsonPath('message', 'Accès réservé à l\'administrateur.');

        $this->postJson('/api/admin/matieres', ['libelle' => 'Piratage'])->assertForbidden();
        $this->assertDatabaseCount('matieres', 0);
    }

    public function test_l_administrateur_voit_les_3_cycles_et_leurs_niveaux(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->getJson('/api/admin/cycles')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.code', 'moyen')
            ->assertJsonCount(4, 'data.0.niveaux')
            ->assertJsonPath('data.1.niveaux.2.libelle', 'Terminale')
            ->assertJsonCount(5, 'data.2.niveaux');
    }

    public function test_le_pre_remplissage_peut_etre_relance_sans_doublons(): void
    {
        $this->seed(StructureSeeder::class);

        $this->assertDatabaseCount('cycles', 3);
        $this->assertDatabaseCount('niveaux', 12);
    }
}
