<?php

namespace App\Http\Controllers;

use App\Http\Requests\MesInformationsRequest;
use App\Http\Requests\MotDePasseRequest;
use App\Http\Resources\UtilisateurResource;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Compte de l'apprenant connecté.
 */
class CompteController extends Controller
{
    public function show(Request $request): UtilisateurResource
    {
        return new UtilisateurResource($request->user());
    }

    /** Corrige le prénom, le nom, le téléphone, l'e-mail ou le numéro du parent. */
    public function update(MesInformationsRequest $request): UtilisateurResource
    {
        $request->user()->update($request->donnees());

        return new UtilisateurResource($request->user()->fresh());
    }

    /**
     * Change le mot de passe. Les autres appareils connectés sont déconnectés ;
     * celui-ci reste connecté.
     */
    public function changerMotDePasse(MotDePasseRequest $request): Response
    {
        $utilisateur = $request->user();
        $utilisateur->forceFill([
            'password' => $request->string('password'),
            'remember_token' => Str::random(60),
        ])->save();

        DB::table('sessions')
            ->where('user_id', $utilisateur->id)
            ->where('id', '!=', $request->session()->getId())
            ->delete();
        $request->session()->migrate(true);

        // Cet appareil était « resté connecté » : son cookie est renouvelé avec le nouveau jeton
        // (sinon il serait déconnecté à la prochaine longue pause).
        $garde = Auth::guard('web');
        if ($request->hasCookie($garde->getRecallerName())) {
            $garde->login($utilisateur, remember: true);
        }

        return response()->noContent();
    }

    /**
     * Supprime définitivement le compte, après confirmation du mot de passe.
     */
    public function destroy(Request $request): Response
    {
        $request->validate(
            ['password' => ['required', 'string']],
            ['password.required' => 'Saisissez votre mot de passe pour confirmer.'],
        );

        $utilisateur = $request->user();

        if (! Hash::check($request->string('password'), $utilisateur->password)) {
            throw ValidationException::withMessages([
                'password' => 'Mot de passe incorrect.',
            ]);
        }

        // Déconnexion AVANT la suppression : la déconnexion réenregistre l'utilisateur
        // (nouveau jeton « se souvenir de moi »), ce qui recréerait un compte déjà supprimé.
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        DB::transaction(function () use ($utilisateur) {
            // On efface aussi toutes ses sessions ouvertes (autres appareils compris).
            DB::table('sessions')->where('user_id', $utilisateur->id)->delete();
            $utilisateur->notifications()->delete();
            $utilisateur->delete();
        });

        return response()->noContent();
    }
}
