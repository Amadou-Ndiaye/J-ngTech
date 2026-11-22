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
        if (Auth::guard('web')->check()) {
            return response()->json(['message' => 'Vous êtes déjà connecté.'], 409);
        }

        return $next($request);
    }
}
