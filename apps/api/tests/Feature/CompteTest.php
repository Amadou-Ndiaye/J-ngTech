<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CompteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
    }

    public function test_moi_renvoie_l_apprenant_connecte_sans_donnees_sensibles(): void
    {
        $utilisateur = User::factory()->mineur()->create();

        $this->actingAs($utilisateur)
            ->getJson('/api/moi')
            ->assertOk()
            ->assertExactJson(['data' => [
                'id' => $utilisateur->id,
                'prenom' => $utilisateur->prenom,
                'nom' => $utilisateur->nom,
                'email' => null,
                'telephone' => $utilisateur->telephone,
                'role' => 'apprenant',
                'est_mineur' => true,
                'a_un_parcours' => false,
                'premium_jusqu_au' => null,
            ]]);
    }

    public function test_moi_refuse_un_visiteur_non_connecte(): void
    {
        $this->getJson('/api/moi')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Vous devez être connecté.');
    }

    public function test_suppression_du_compte_avec_le_bon_mot_de_passe(): void
    {
        $utilisateur = User::factory()->create();

        $this->actingAs($utilisateur)
            ->deleteJson('/api/moi', ['password' => 'motdepasse1'])
            ->assertNoContent();

        $this->assertModelMissing($utilisateur);
        $this->assertGuest('web');
    }

    public function test_suppression_refusee_avec_un_mauvais_mot_de_passe(): void
    {
        $utilisateur = User::factory()->create();

        $this->actingAs($utilisateur)
            ->deleteJson('/api/moi', ['password' => 'mauvais1'])
            ->assertJsonValidationErrors(['password' => 'Mot de passe incorrect.']);

        $this->assertModelExists($utilisateur);
    }

    public function test_suppression_impossible_sans_etre_connecte(): void
    {
        $this->deleteJson('/api/moi', ['password' => 'motdepasse1'])->assertUnauthorized();
    }
}
