<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\ConnexionRequest;
use App\Http\Resources\UtilisateurResource;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/**
 * Connexion et déconnexion (session sécurisée par cookie, via Sanctum).
 */
class SessionController extends Controller
{
    public function store(ConnexionRequest $request): UtilisateurResource
    {
        // « Rester connecté » : la connexion survit aux longues pauses et à la fermeture du
        // navigateur. Décochée (téléphone partagé) : fin après SESSION_LIFETIME sans activité.
        if (! Auth::guard('web')->attempt($request->identifiants(), $request->boolean('rester_connecte'))) {
            // Message volontairement vague : on ne révèle pas si le compte existe.
            throw ValidationException::withMessages([
                'identifiant' => 'Identifiant ou mot de passe incorrect.',
            ]);
        }

        // Nouvel identifiant de session : protège contre la « fixation de session ».
        $request->session()->regenerate();

        return new UtilisateurResource(Auth::guard('web')->user());
    }

    public function destroy(Request $request): Response
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
