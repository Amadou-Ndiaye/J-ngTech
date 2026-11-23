<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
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
                'telephone_parent' => $utilisateur->telephone_parent,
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

    public function test_l_apprenant_corrige_ses_informations(): void
    {
        $moi = User::factory()->create(['telephone' => '+221770000001', 'email' => null]);

        $this->actingAs($moi)->putJson('/api/moi', [
            'prenom' => 'Awa',
            'nom' => 'Diop',
            'telephone' => '77 000 00 09',
            'email' => ' Awa.Diop@Exemple.com ',
        ])->assertOk()
            ->assertJsonPath('data.prenom', 'Awa')
            ->assertJsonPath('data.telephone', '+221770000009')
            ->assertJsonPath('data.email', 'awa.diop@exemple.com');
    }

    public function test_il_peut_retirer_son_telephone_mais_garder_un_moyen_de_connexion(): void
    {
        $moi = User::factory()->create(['telephone' => '+221770000001', 'email' => 'awa@exemple.com']);

        $this->actingAs($moi)->putJson('/api/moi', [
            'prenom' => 'Awa', 'nom' => 'Diop', 'telephone' => '', 'email' => 'awa@exemple.com',
        ])->assertOk()->assertJsonPath('data.telephone', null);

        $this->putJson('/api/moi', ['prenom' => 'Awa', 'nom' => 'Diop', 'telephone' => '', 'email' => ''])
            ->assertJsonValidationErrors(['telephone', 'email']);
    }

    public function test_pas_de_numero_ou_d_e_mail_deja_pris_par_un_autre_compte(): void
    {
        User::factory()->create(['telephone' => '+221770000005', 'email' => 'pris@exemple.com']);
        $moi = User::factory()->create(['telephone' => '+221770000001']);

        $this->actingAs($moi)->putJson('/api/moi', [
            'prenom' => 'A', 'nom' => 'B', 'telephone' => '770000005', 'email' => 'pris@exemple.com',
        ])->assertJsonValidationErrors([
            'telephone' => 'Un compte existe déjà avec ce numéro.',
            'email' => 'Un compte existe déjà avec cette adresse e-mail.',
        ]);

        // Garder son propre numéro est permis.
        $this->putJson('/api/moi', ['prenom' => 'A', 'nom' => 'B', 'telephone' => '+221770000001'])
            ->assertOk();
    }

    public function test_un_mineur_corrige_le_numero_de_son_parent_mais_pas_son_statut(): void
    {
        $mineur = User::factory()->mineur()->create(['telephone' => '+221770000001']);

        $this->actingAs($mineur)->putJson('/api/moi', [
            'prenom' => 'Awa', 'nom' => 'Diop', 'telephone' => '770000001',
            'telephone_parent' => '76 111 22 33', 'est_mineur' => false, 'role' => 'admin',
        ])->assertOk()->assertJsonPath('data.telephone_parent', '+221761112233');

        $mineur->refresh();
        $this->assertTrue($mineur->est_mineur);
        $this->assertSame('apprenant', $mineur->role);

        $this->putJson('/api/moi', ['prenom' => 'Awa', 'nom' => 'Diop', 'telephone' => '770000001', 'telephone_parent' => ''])
            ->assertJsonValidationErrors('telephone_parent');
    }

    public function test_un_majeur_n_a_pas_de_numero_de_parent(): void
    {
        $majeur = User::factory()->create(['telephone' => '+221770000001']);

        $this->actingAs($majeur)->putJson('/api/moi', [
            'prenom' => 'A', 'nom' => 'B', 'telephone' => '770000001', 'telephone_parent' => '761112233',
        ])->assertJsonValidationErrors(['telephone_parent' => 'Ce champ ne concerne que les mineurs.']);
    }

    public function test_changer_son_mot_de_passe(): void
    {
        $moi = User::factory()->create();

        $this->actingAs($moi)->putJson('/api/moi/mot-de-passe', [
            'mot_de_passe_actuel' => 'motdepasse1',
            'password' => 'nouveau2026',
            'password_confirmation' => 'nouveau2026',
        ])->assertNoContent();

        $this->assertTrue(Hash::check('nouveau2026', $moi->fresh()->password));
    }

    public function test_changer_son_mot_de_passe_garde_rester_connecte_sur_cet_appareil(): void
    {
        $moi = User::factory()->create(['remember_token' => 'ancien-jeton']);
        $cookie = Auth::guard('web')->getRecallerName();

        $this->actingAs($moi)
            ->withCredentials() // les requêtes JSON de test n'envoient les cookies qu'avec cette option
            ->withCookie($cookie, $moi->id.'|ancien-jeton|'.$moi->password)
            ->putJson('/api/moi/mot-de-passe', [
                'mot_de_passe_actuel' => 'motdepasse1',
                'password' => 'nouveau2026',
                'password_confirmation' => 'nouveau2026',
            ])->assertNoContent()->assertCookie($cookie);

        // Nouveau jeton : les autres appareils « restés connectés » sont déconnectés.
        $this->assertNotSame('ancien-jeton', $moi->fresh()->remember_token);
    }

    public function test_le_mot_de_passe_actuel_est_obligatoire_et_verifie(): void
    {
        $moi = User::factory()->create();

        $this->actingAs($moi)->putJson('/api/moi/mot-de-passe', [
            'mot_de_passe_actuel' => 'mauvais123',
            'password' => 'nouveau2026',
            'password_confirmation' => 'nouveau2026',
        ])->assertJsonValidationErrors(['mot_de_passe_actuel' => 'Mot de passe actuel incorrect.']);

        $this->putJson('/api/moi/mot-de-passe', [
            'mot_de_passe_actuel' => 'motdepasse1',
            'password' => 'court',
            'password_confirmation' => 'autre',
        ])->assertJsonValidationErrors('password');

        $this->assertTrue(Hash::check('motdepasse1', $moi->fresh()->password));
    }

    public function test_modifier_son_compte_exige_d_etre_connecte(): void
    {
        $this->putJson('/api/moi', ['prenom' => 'X'])->assertUnauthorized();
        $this->putJson('/api/moi/mot-de-passe', [])->assertUnauthorized();
    }
}
