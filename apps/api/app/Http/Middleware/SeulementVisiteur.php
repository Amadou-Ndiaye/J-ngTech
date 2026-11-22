<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Réserve une route (inscription, connexion) aux visiteurs non connectés.
 * Pour une API, on répond en JSON au lieu de rediriger vers une page web.
 */
class SeulementVisiteur
{
    public function handle(Request $request, Closure $next): Response
    {
        // Sans session (requête qui ne vient pas du site JàngTech), on refuse proprement
        // au lieu de provoquer une erreur 500 dans la connexion ou l'inscription.
        if (! $request->hasSession()) {
            return response()->json(['message' => 'Requête refusée : utilisez le site JàngTech.'], 403);
        }

        if (Auth::guard('web')->check()) {
            return response()->json(['message' => 'Vous êtes déjà connecté.'], 409);
        }

        return $next($request);
    }
}
