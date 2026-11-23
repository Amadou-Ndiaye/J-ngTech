<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class InscriptionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Simule un appel venant du front Angular (session par cookie).
        $this->withHeader('Referer', 'http://localhost:4200');
    }

    /**
     * @param  array<string, mixed>  $surcharges
     * @return array<string, mixed>
     */
    private function donnees(array $surcharges = []): array
    {
        return array_merge([
            'prenom' => 'Awa',
            'nom' => 'Diop',
            'telephone' => '77 123 45 67',
            'password' => 'motdepasse1',
            'password_confirmation' => 'motdepasse1',
            'est_mineur' => false,
            'cgu_acceptees' => true,
        ], $surcharges);
    }

    public function test_un_majeur_peut_s_inscrire_et_est_connecte(): void
    {
        $this->postJson('/api/inscription', $this->donnees())
            ->assertCreated()
            ->assertJsonPath('data.prenom', 'Awa')
            ->assertJsonPath('data.telephone', '+221771234567')
            ->assertJsonPath('data.role', 'apprenant')
            ->assertJsonMissingPath('data.password')
            // Reste connecté sur son appareil, comme avec la case cochée à la connexion.
            ->assertCookie(Auth::guard('web')->getRecallerName());

        $utilisateur = User::firstWhere('telephone', '+221771234567');
        $this->assertNotNull($utilisateur);
        $this->assertNotNull($utilisateur->cgu_acceptees_at);
        $this->assertNull($utilisateur->telephone_parent);
        $this->assertAuthenticatedAs($utilisateur, 'web');
    }

    public function test_le_mot_de_passe_est_hache(): void
    {
        $this->postJson('/api/inscription', $this->donnees())->assertCreated();

        $this->assertNotSame('motdepasse1', User::first()->password);
    }

    public function test_un_mineur_doit_fournir_le_telephone_et_l_accord_d_un_parent(): void
    {
        $this->postJson('/api/inscription', $this->donnees(['est_mineur' => true]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['telephone_parent', 'accord_parental']);

        $this->assertDatabaseCount('users', 0);
    }

    public function test_un_mineur_avec_accord_parental_peut_s_inscrire(): void
    {
        $this->postJson('/api/inscription', $this->donnees([
            'est_mineur' => true,
            'telephone_parent' => '+221 78 000 00 00',
            'accord_parental' => true,
        ]))->assertCreated()->assertJsonPath('data.est_mineur', true);

        $utilisateur = User::first();
        $this->assertSame('+221780000000', $utilisateur->telephone_parent);
        $this->assertNotNull($utilisateur->accord_parental_at);
    }

    public function test_le_telephone_du_parent_doit_differer_de_celui_de_l_apprenant(): void
    {
        $this->postJson('/api/inscription', $this->donnees([
            'est_mineur' => true,
            'telephone_parent' => '771234567',
            'accord_parental' => true,
        ]))->assertJsonValidationErrors('telephone_parent');
    }

    public function test_un_numero_non_senegalais_est_refuse(): void
    {
        $this->postJson('/api/inscription', $this->donnees(['telephone' => '33 123 45 67']))
            ->assertJsonValidationErrors('telephone');
    }

    public function test_un_numero_deja_utilise_est_refuse(): void
    {
        User::factory()->create(['telephone' => '+221771234567']);

        $this->postJson('/api/inscription', $this->donnees(['telephone' => '771234567']))
            ->assertJsonValidationErrors(['telephone' => 'Un compte existe déjà avec ce numéro.']);
    }

    public function test_un_mot_de_passe_trop_faible_est_refuse(): void
    {
        foreach (['court1', 'sanschiffre', '12345678'] as $faible) {
            $this->postJson('/api/inscription', $this->donnees([
                'password' => $faible,
                'password_confirmation' => $faible,
            ]))->assertJsonValidationErrors('password');
        }
    }

    public function test_les_conditions_d_utilisation_doivent_etre_acceptees(): void
    {
        $this->postJson('/api/inscription', $this->donnees(['cgu_acceptees' => false]))
            ->assertJsonValidationErrors('cgu_acceptees');
    }

    public function test_on_ne_peut_pas_s_inscrire_comme_administrateur(): void
    {
        $this->postJson('/api/inscription', $this->donnees(['role' => 'admin']))->assertCreated();

        $this->assertSame(User::ROLE_APPRENANT, User::first()->role);
    }

    public function test_inscription_avec_un_e_mail_sans_telephone(): void
    {
        $donnees = $this->donnees(['email' => '  Awa.Diop@Exemple.com ']);
        unset($donnees['telephone']);

        $this->postJson('/api/inscription', $donnees)
            ->assertCreated()
            ->assertJsonPath('data.email', 'awa.diop@exemple.com')
            ->assertJsonPath('data.telephone', null);

        $this->assertAuthenticated('web');
    }

    public function test_un_champ_telephone_vide_est_ignore_si_l_e_mail_est_donne(): void
    {
        $this->postJson('/api/inscription', $this->donnees(['telephone' => '', 'email' => 'awa@exemple.com']))
            ->assertCreated();
    }

    public function test_il_faut_un_telephone_ou_un_e_mail(): void
    {
        $donnees = $this->donnees();
        unset($donnees['telephone']);

        $this->postJson('/api/inscription', $donnees)->assertJsonValidationErrors([
            'telephone' => 'Saisissez votre numéro de téléphone ou votre adresse e-mail.',
            'email' => 'Saisissez votre adresse e-mail ou votre numéro de téléphone.',
        ]);
    }

    public function test_un_e_mail_invalide_est_refuse(): void
    {
        $this->postJson('/api/inscription', $this->donnees(['telephone' => '', 'email' => 'awa@']))
            ->assertJsonValidationErrors(['email' => 'Saisissez une adresse e-mail valide (ex. awa@exemple.com).']);
    }

    public function test_un_e_mail_deja_utilise_est_refuse_quelle_que_soit_la_casse(): void
    {
        User::factory()->create(['email' => 'awa@exemple.com']);

        $this->postJson('/api/inscription', $this->donnees(['telephone' => '', 'email' => 'AWA@exemple.com']))
            ->assertJsonValidationErrors(['email' => 'Un compte existe déjà avec cette adresse e-mail.']);
    }
}
