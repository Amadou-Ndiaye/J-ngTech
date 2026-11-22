<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Étape 9 : points de sécurité vérifiés avant le lancement. */
class SecuriteTest extends TestCase
{
    use RefreshDatabase;

    public function test_connexion_sans_session_refusee_proprement(): void
    {
        // Pas d'en-tête Referer : la requête ne vient pas du site, Sanctum n'ouvre pas de session.
        $this->postJson('/api/connexion', ['identifiant' => '770000001', 'password' => 'x'])
            ->assertForbidden()
            ->assertJsonPath('message', 'Requête refusée : utilisez le site JàngTech.');

        $this->postJson('/api/inscription', [])->assertForbidden();
    }

    public function test_entetes_de_securite(): void
    {
        $this->getJson('/api/health')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_les_donnees_personnelles_ne_sont_pas_mises_en_cache(): void
    {
        $this->withHeader('Referer', 'http://localhost:4200')
            ->actingAs(User::factory()->create())
            ->getJson('/api/moi')
            ->assertHeader('Cache-Control', 'no-store, private');
    }

    public function test_le_mot_de_passe_n_est_jamais_renvoye(): void
    {
        $reponse = $this->withHeader('Referer', 'http://localhost:4200')
            ->actingAs(User::factory()->create())
            ->getJson('/api/moi');

        $this->assertStringNotContainsString('password', $reponse->getContent());
        $this->assertStringNotContainsString('remember_token', $reponse->getContent());
    }
}
