<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CreerAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_cree_un_compte_administrateur(): void
    {
        $this->artisan('jangtech:creer-admin')
            ->expectsQuestion('Numéro de téléphone (mobile sénégalais)', '77 555 55 55')
            ->expectsQuestion('Prénom', 'Admin')
            ->expectsQuestion('Nom', 'JàngTech')
            ->expectsQuestion('Mot de passe (8 caractères minimum, lettres et chiffres)', 'secret123')
            ->expectsQuestion('Confirmez le mot de passe', 'secret123')
            ->assertSuccessful();

        $admin = User::firstWhere('telephone', '+221775555555');
        $this->assertTrue($admin->estAdmin());
        $this->assertTrue(Hash::check('secret123', $admin->password));
    }

    public function test_refuse_un_mot_de_passe_faible(): void
    {
        $this->artisan('jangtech:creer-admin')
            ->expectsQuestion('Numéro de téléphone (mobile sénégalais)', '775555555')
            ->expectsQuestion('Prénom', 'Admin')
            ->expectsQuestion('Nom', 'JàngTech')
            ->expectsQuestion('Mot de passe (8 caractères minimum, lettres et chiffres)', 'faible')
            ->expectsQuestion('Confirmez le mot de passe', 'faible')
            ->assertFailed();

        $this->assertDatabaseCount('users', 0);
    }

    public function test_refuse_un_numero_invalide(): void
    {
        $this->artisan('jangtech:creer-admin')
            ->expectsQuestion('Numéro de téléphone (mobile sénégalais)', '33 123 45 67')
            ->assertFailed();
    }

    public function test_peut_promouvoir_un_compte_existant(): void
    {
        $apprenant = User::factory()->create(['telephone' => '+221775555555']);

        $this->artisan('jangtech:creer-admin')
            ->expectsQuestion('Numéro de téléphone (mobile sénégalais)', '775555555')
            ->expectsConfirmation(
                "Ce numéro appartient à {$apprenant->prenom} {$apprenant->nom}. Lui donner le rôle administrateur ?",
                'yes',
            )
            ->assertSuccessful();

        $this->assertTrue($apprenant->fresh()->estAdmin());
    }
}
