<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Support\TelephoneSenegal;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

/**
 * Crée le compte administrateur, ou donne le rôle admin à un compte existant.
 * Volontairement disponible uniquement en ligne de commande : personne ne peut
 * devenir administrateur depuis le site.
 */
class CreerAdmin extends Command
{
    protected $signature = 'jangtech:creer-admin';

    protected $description = 'Crée le compte administrateur de JàngTech';

    public function handle(): int
    {
        $telephone = TelephoneSenegal::normaliser($this->ask('Numéro de téléphone (mobile sénégalais)'));

        if ($telephone === null) {
            $this->error('Numéro invalide : saisissez un numéro mobile sénégalais (ex. 77 123 45 67).');

            return self::FAILURE;
        }

        $existant = User::firstWhere('telephone', $telephone);

        if ($existant !== null) {
            return $this->promouvoir($existant);
        }

        return $this->creer($telephone);
    }

    private function promouvoir(User $utilisateur): int
    {
        if ($utilisateur->estAdmin()) {
            $this->info("{$utilisateur->prenom} {$utilisateur->nom} est déjà administrateur.");

            return self::SUCCESS;
        }

        if (! $this->confirm("Ce numéro appartient à {$utilisateur->prenom} {$utilisateur->nom}. Lui donner le rôle administrateur ?")) {
            $this->warn('Aucune modification.');

            return self::SUCCESS;
        }

        $utilisateur->forceFill(['role' => User::ROLE_ADMIN])->save();
        $this->info('Rôle administrateur attribué.');

        return self::SUCCESS;
    }

    private function creer(string $telephone): int
    {
        $donnees = [
            'prenom' => $this->ask('Prénom'),
            'nom' => $this->ask('Nom'),
            'password' => $this->secret('Mot de passe (8 caractères minimum, lettres et chiffres)'),
            'password_confirmation' => $this->secret('Confirmez le mot de passe'),
        ];

        $validation = Validator::make($donnees, [
            'prenom' => ['required', 'string', 'max:100'],
            'nom' => ['required', 'string', 'max:100'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ]);

        if ($validation->fails()) {
            foreach ($validation->errors()->all() as $message) {
                $this->error($message);
            }

            return self::FAILURE;
        }

        $admin = new User([
            'prenom' => $donnees['prenom'],
            'nom' => $donnees['nom'],
            'telephone' => $telephone,
            'password' => $donnees['password'],
            'est_mineur' => false,
            'cgu_acceptees_at' => now(),
        ]);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $this->info("Compte administrateur créé pour {$admin->prenom} {$admin->nom} ({$telephone}).");

        return self::SUCCESS;
    }
}
