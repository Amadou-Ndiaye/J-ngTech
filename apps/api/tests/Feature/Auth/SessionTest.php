<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class SessionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
    }

    public function test_connexion_avec_le_bon_mot_de_passe(): void
    {
        $utilisateur = User::factory()->create(['telephone' => '+221771234567']);

        $this->postJson('/api/connexion', [
            'identifiant' => '77 123 45 67',
            'password' => 'motdepasse1',
        ])->assertOk()->assertJsonPath('data.id', $utilisateur->id);

        $this->assertAuthenticatedAs($utilisateur, 'web');
    }

    /** Nom du cookie « se souvenir de moi » de Laravel. */
    private function cookieResterConnecte(): string
    {
        return Auth::guard('web')->getRecallerName();
    }

    public function test_rester_connecte_coche_pose_le_cookie_de_longue_duree(): void
    {
        User::factory()->create(['telephone' => '+221771234567']);

        $this->postJson('/api/connexion', [
            'identifiant' => '771234567',
            'password' => 'motdepasse1',
            'rester_connecte' => true,
        ])->assertOk()->assertCookie($this->cookieResterConnecte());
    }

    public function test_rester_connecte_dure_10_mois(): void
    {
        User::factory()->create(['telephone' => '+221771234567']);

        $cookie = $this->postJson('/api/connexion', [
            'identifiant' => '771234567',
            'password' => 'motdepasse1',
            'rester_connecte' => true,
        ])->getCookie($this->cookieResterConnecte(), decrypt: false);

        $jours = (int) round(($cookie->getExpiresTime() - time()) / 86400);
        $this->assertSame(300, $jours);
    }

    public function test_rester_connecte_decoche_pas_de_cookie_de_longue_duree(): void
    {
        User::factory()->create(['telephone' => '+221771234567']);

        $this->postJson('/api/connexion', [
            'identifiant' => '771234567',
            'password' => 'motdepasse1',
            'rester_connecte' => false,
        ])->assertOk()->assertCookieMissing($this->cookieResterConnecte());

        $this->assertAuthenticated('web');
    }

    public function test_connexion_avec_l_e_mail_quelle_que_soit_la_casse(): void
    {
        $utilisateur = User::factory()->create(['telephone' => null, 'email' => 'awa@exemple.com']);

        $this->postJson('/api/connexion', [
            'identifiant' => ' Awa@Exemple.com ',
            'password' => 'motdepasse1',
        ])->assertOk()->assertJsonPath('data.id', $utilisateur->id);

        $this->assertAuthenticatedAs($utilisateur, 'web');
    }

    public function test_un_e_mail_inconnu_donne_le_meme_message(): void
    {
        $this->postJson('/api/connexion', [
            'identifiant' => 'personne@exemple.com',
            'password' => 'motdepasse1',
        ])->assertJsonValidationErrors(['identifiant' => 'Identifiant ou mot de passe incorrect.']);
    }

    public function test_connexion_refusee_avec_un_mauvais_mot_de_passe(): void
    {
        User::factory()->create(['telephone' => '+221771234567']);

        $this->postJson('/api/connexion', [
            'identifiant' => '771234567',
            'password' => 'mauvais1',
        ])->assertJsonValidationErrors([
            'identifiant' => 'Identifiant ou mot de passe incorrect.',
        ]);

        $this->assertGuest('web');
    }

    public function test_le_meme_message_si_le_numero_n_existe_pas(): void
    {
        $this->postJson('/api/connexion', [
            'identifiant' => '771234567',
            'password' => 'motdepasse1',
        ])->assertJsonValidationErrors([
            'identifiant' => 'Identifiant ou mot de passe incorrect.',
        ]);
    }

    public function test_bloque_apres_5_tentatives_en_une_minute(): void
    {
        User::factory()->create(['telephone' => '+221771234567']);
        $tentative = ['identifiant' => '771234567', 'password' => 'mauvais1'];

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/connexion', $tentative)->assertUnprocessable();
        }

        $this->postJson('/api/connexion', $tentative)
            ->assertTooManyRequests()
            ->assertJsonPath('message', 'Trop de tentatives. Réessayez dans une minute.');
    }

    public function test_un_apprenant_deja_connecte_ne_peut_ni_se_connecter_ni_s_inscrire(): void
    {
        $this->actingAs(User::factory()->create());

        $this->postJson('/api/connexion', ['identifiant' => '771234567', 'password' => 'motdepasse1'])
            ->assertStatus(409)
            ->assertJsonPath('message', 'Vous êtes déjà connecté.');

        $this->postJson('/api/inscription', [])->assertStatus(409);
    }

    public function test_deconnexion(): void
    {
        $this->actingAs(User::factory()->create());

        $this->postJson('/api/deconnexion')->assertNoContent();

        $this->assertGuest('web');
    }

    public function test_deconnexion_impossible_sans_etre_connecte(): void
    {
        $this->postJson('/api/deconnexion')->assertUnauthorized();
    }
}
