<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

/**
 * Liste des utilisateurs. Au MVP, il n'y a pas de SMS : un mot de passe oublié
 * est réinitialisé par l'administrateur, qui transmet le nouveau à l'apprenant.
 */
class UtilisateurController extends Controller
{
    public function index(): JsonResponse
    {
        $utilisateurs = User::with('parcours.niveau', 'parcours.serie', 'parcours.filiere')
            ->latest()
            ->get()
            ->map(fn (User $u) => $this->presenter($u));

        return response()->json(['data' => $utilisateurs]);
    }

    public function update(Request $request, User $utilisateur): JsonResponse
    {
        $request->validate([
            'nouveau_mot_de_passe' => ['required', 'string', Password::min(8)->letters()->numbers()],
        ], [], ['nouveau_mot_de_passe' => 'nouveau mot de passe']);

        DB::transaction(function () use ($request, $utilisateur) {
            // Nouveau jeton « se souvenir de moi » : les appareils « restés connectés » sont
            // déconnectés, comme les sessions ouvertes avec l'ancien mot de passe.
            $utilisateur->forceFill([
                'password' => $request->string('nouveau_mot_de_passe'),
                'remember_token' => Str::random(60),
            ])->save();
            DB::table('sessions')->where('user_id', $utilisateur->id)->delete();
        });

        return response()->json(['data' => $this->presenter($utilisateur->fresh())]);
    }

    /** @return array<string, mixed> */
    private function presenter(User $u): array
    {
        $parcours = $u->parcours;

        return [
            'id' => $u->id,
            'nom_complet' => "{$u->prenom} {$u->nom}",
            'telephone' => $u->telephone,
            'email' => $u->email,
            'contact' => $u->contact(),
            'role' => $u->role,
            'est_mineur' => $u->est_mineur,
            'parcours' => $parcours
                ? trim($parcours->niveau->libelle.' '.($parcours->serie?->code ?? $parcours->filiere?->libelle ?? ''))
                : null,
            'premium_jusqu_au' => $u->premiumJusquAu(),
            'inscrit_le' => $u->created_at?->format('d/m/Y'),
            // Toujours vide : le formulaire ne sert qu'à saisir un nouveau mot de passe.
            'nouveau_mot_de_passe' => null,
        ];
    }
}
