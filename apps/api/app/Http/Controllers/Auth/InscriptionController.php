<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\InscriptionRequest;
use App\Http\Resources\UtilisateurResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class InscriptionController extends Controller
{
    /**
     * Crée le compte puis connecte directement l'apprenant.
     */
    public function __invoke(InscriptionRequest $request): JsonResponse
    {
        $donnees = $request->validated();
        $estMineur = (bool) $donnees['est_mineur'];

        $utilisateur = User::create([
            'prenom' => $donnees['prenom'],
            'nom' => $donnees['nom'],
            'telephone' => $donnees['telephone'] ?? null,
            'email' => $donnees['email'] ?? null,
            'password' => $donnees['password'],
            'est_mineur' => $estMineur,
            'telephone_parent' => $estMineur ? $donnees['telephone_parent'] : null,
            'accord_parental_at' => $estMineur ? now() : null,
            'cgu_acceptees_at' => now(),
        ]);

        // Comme la case « Rester connecté » de la connexion, cochée par défaut : l'élève vient de
        // créer son compte sur son propre appareil.
        Auth::guard('web')->login($utilisateur, remember: true);
        $request->session()->regenerate();

        return (new UtilisateurResource($utilisateur))
            ->response()
            ->setStatusCode(201);
    }
}
