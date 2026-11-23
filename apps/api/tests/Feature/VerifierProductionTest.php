<?php

namespace Tests\Feature;

use App\Console\Commands\VerifierProduction;
use App\Models\User;
use Database\Seeders\StructureSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Commande jangtech:verifier-production : contrôle avant la mise en ligne. */
class VerifierProductionTest extends TestCase
{
    use RefreshDatabase;

    /** Réglages d'un serveur correctement configuré. */
    private function reglagesDeProduction(): void
    {
        // Remplir la base avant de passer en mode production (sinon Laravel demande confirmation).
        $this->seed(StructureSeeder::class);
        User::factory()->create(['role' => User::ROLE_ADMIN]);

        $this->app['env'] = 'production';
        config([
            'app.debug' => false,
            'app.key' => 'base64:'.base64_encode(str_repeat('a', 32)),
            'app.url' => 'https://jangtech.sn',
            'session.secure' => true,
            'session.encrypt' => true,
            'sanctum.stateful' => ['jangtech.sn'],
            'logging.default' => 'daily',
        ]);
    }

    public function test_tout_est_bon_sur_un_serveur_bien_regle(): void
    {
        $this->reglagesDeProduction();

        $this->artisan('jangtech:verifier-production')
            ->expectsOutputToContain('Tous les réglages techniques sont bons.')
            ->assertSuccessful();
    }

    public function test_reglages_de_developpement_refuses(): void
    {
        // Réglages des tests (APP_ENV=testing, http://localhost, pas d'administrateur…).
        $this->artisan('jangtech:verifier-production')
            ->expectsOutputToContain('Mettez APP_ENV=production dans .env.')
            ->expectsOutputToContain('Lancez php artisan jangtech:creer-admin.')
            ->assertFailed();
    }

    public function test_journal_unique_signale(): void
    {
        $this->reglagesDeProduction();
        config(['logging.default' => 'stack', 'logging.channels.stack.channels' => ['single']]);

        $this->artisan('jangtech:verifier-production')
            ->expectsOutputToContain('Mettez LOG_CHANNEL=daily')
            ->expectsOutputToContain('1 point(s) à corriger')
            ->assertFailed();
    }

    public function test_debogage_actif_signale(): void
    {
        $this->reglagesDeProduction();
        config(['app.debug' => true]);

        $this->artisan('jangtech:verifier-production')
            ->expectsOutputToContain('Mettez APP_DEBUG=false')
            ->expectsOutputToContain('1 point(s) à corriger')
            ->assertFailed();
    }

    public function test_domaine_non_autorise_pour_la_connexion_signale(): void
    {
        $this->reglagesDeProduction();
        config(['sanctum.stateful' => ['localhost:4200']]);

        $this->artisan('jangtech:verifier-production')
            ->expectsOutputToContain('Mettez SANCTUM_STATEFUL_DOMAINS')
            ->assertFailed();
    }

    public function test_compte_de_demonstration_signale(): void
    {
        $this->reglagesDeProduction();
        User::factory()->create(['telephone' => VerifierProduction::TELEPHONES_DEMO[1]]);

        $this->artisan('jangtech:verifier-production')
            ->expectsOutputToContain('Supprimez les comptes de démonstration')
            ->assertFailed();
    }
}
