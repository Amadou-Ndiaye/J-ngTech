<?php

namespace App\Console\Commands;

use App\Models\Cycle;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Database\Migrations\Migrator;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Vérifie, sur le serveur, les réglages techniques à respecter avant d'ouvrir JàngTech au public
 * (cahier des charges, 9.A). Ne modifie rien : affiche chaque point, OK ou À CORRIGER.
 * Code de sortie 1 si au moins un point est à corriger.
 */
class VerifierProduction extends Command
{
    protected $signature = 'jangtech:verifier-production';

    protected $description = 'Vérifie les réglages de JàngTech avant la mise en ligne';

    /** Numéros des comptes de démonstration créés par DatabaseSeeder. */
    public const TELEPHONES_DEMO = ['+221770000001', '+221770000002', '+221770000003'];

    public function handle(Migrator $migrator): int
    {
        $points = [
            ['Mode production (APP_ENV=production)', app()->environment('production'),
                'Mettez APP_ENV=production dans .env.'],
            ['Mode débogage coupé (APP_DEBUG=false)', ! config('app.debug'),
                'Mettez APP_DEBUG=false : sinon une erreur peut afficher des secrets.'],
            ['Clé de chiffrement présente (APP_KEY)', filled(config('app.key')),
                'Lancez php artisan key:generate.'],
            ['Adresse du site en HTTPS (APP_URL)', str_starts_with((string) config('app.url'), 'https://'),
                'Mettez APP_URL=https://… (HTTPS obligatoire).'],
            ['Cookie de session seulement en HTTPS', (bool) config('session.secure'),
                'Mettez SESSION_SECURE_COOKIE=true.'],
            ['Session chiffrée', (bool) config('session.encrypt'),
                'Mettez SESSION_ENCRYPT=true.'],
            ['Domaine du site autorisé pour la connexion (Sanctum)', $this->domaineAutorise(),
                'Mettez SANCTUM_STATEFUL_DOMAINS=<domaine de APP_URL>, sans https://.'],
            ['Journal des erreurs renouvelé chaque jour', $this->journalQuotidien(),
                'Mettez LOG_CHANNEL=daily et LOG_DAILY_DAYS=14 : sinon le journal grossit sans fin.'],
        ];

        $baseJoignable = $this->baseJoignable();
        $points[] = ['Base de données joignable', $baseJoignable,
            'Vérifiez DB_HOST, DB_DATABASE, DB_USERNAME et DB_PASSWORD.'];

        if ($baseJoignable) {
            $points[] = ['Base à jour (aucune migration en attente)', $this->migrationsAJour($migrator),
                'Lancez php artisan migrate --force.'];
            $points[] = ['Structure scolaire présente (cycles, niveaux)', Cycle::query()->exists(),
                'Lancez php artisan db:seed --class=StructureSeeder --force.'];
            $points[] = ['Un compte administrateur existe', User::where('role', User::ROLE_ADMIN)->exists(),
                'Lancez php artisan jangtech:creer-admin.'];
            $points[] = ['Aucun compte de démonstration', ! User::whereIn('telephone', self::TELEPHONES_DEMO)->exists(),
                'Supprimez les comptes de démonstration (mot de passe connu de tous).'];
        }

        $points[] = ['Dossier des PDF modifiable', is_writable(storage_path('app/private')),
            'Donnez au serveur web le droit d\'écrire dans storage/.'];

        $aCorriger = 0;
        foreach ($points as [$libelle, $ok, $conseil]) {
            if ($ok) {
                $this->line("  <info>OK</info>          {$libelle}");
            } else {
                $aCorriger++;
                $this->line("  <error>À CORRIGER</error>  {$libelle}");
                $this->line("              → {$conseil}");
            }
        }

        $this->newLine();
        if ($aCorriger > 0) {
            $this->error("{$aCorriger} point(s) à corriger avant la mise en ligne.");

            return self::FAILURE;
        }

        $this->info('Tous les réglages techniques sont bons.');
        $this->line('Restent à vérifier par une personne : liste de contrôle de docs/deploiement.md.');

        return self::SUCCESS;
    }

    /** Journal « daily » (directement ou dans la pile « stack ») : anciens fichiers effacés. */
    private function journalQuotidien(): bool
    {
        $canal = config('logging.default');
        $canaux = $canal === 'stack' ? (array) config('logging.channels.stack.channels') : [$canal];

        return in_array('daily', $canaux, true);
    }

    private function domaineAutorise(): bool
    {
        $domaine = parse_url((string) config('app.url'), PHP_URL_HOST);

        return is_string($domaine) && in_array($domaine, (array) config('sanctum.stateful'), true);
    }

    private function baseJoignable(): bool
    {
        try {
            DB::connection()->getPdo();

            return true;
        } catch (Throwable) {
            return false;
        }
    }

    private function migrationsAJour(Migrator $migrator): bool
    {
        if (! $migrator->repositoryExists()) {
            return false;
        }

        $fichiers = array_keys($migrator->getMigrationFiles([database_path('migrations')]));

        return array_diff($fichiers, $migrator->getRepository()->getRan()) === [];
    }
}
