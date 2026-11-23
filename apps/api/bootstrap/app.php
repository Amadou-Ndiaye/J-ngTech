<?php

use App\Http\Middleware\EntetesSecurite;
use App\Http\Middleware\OuvertureDansUnOnglet;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Le front Angular s'authentifie par cookie de session sécurisé (Sanctum, mode SPA).
        $middleware->statefulApi();
        $middleware->append(EntetesSecurite::class);
        // Doit passer avant le contrôle de connexion pour transformer son refus (401) en renvoi.
        $middleware->prependToPriorityList(
            before: AuthenticatesRequests::class,
            prepend: OuvertureDansUnOnglet::class,
        );
        // Pas de page « login » côté Laravel : un visiteur non connecté reçoit une erreur 401
        // (même quand le navigateur ouvre directement un lien, ex. un PDF), jamais une redirection.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->render(function (AuthenticationException $exception, Request $request) {
            if ($request->is('api/*')) {
                return response()->json(['message' => 'Vous devez être connecté.'], 401);
            }
        });

        // Suppression d'un élément encore utilisé ailleurs (clé étrangère en « restrict »).
        $exceptions->render(function (QueryException $exception, Request $request) {
            $codeMysql = $exception->errorInfo[1] ?? null;

            if ($request->is('api/*') && $codeMysql === 1451) {
                return response()->json([
                    'message' => 'Suppression impossible : cet élément est encore utilisé ailleurs.',
                ], 409);
            }
        });
    })->create();
