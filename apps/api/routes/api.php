<?php

use App\Http\Controllers\Auth\InscriptionController;
use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\CompteController;
use App\Http\Controllers\HealthController;
use App\Http\Middleware\SeulementVisiteur;
use Illuminate\Support\Facades\Route;

// Toutes les routes de ce fichier sont automatiquement préfixées par /api.

Route::get('/health', HealthController::class)->name('health');

// Réservées aux visiteurs non connectés.
Route::middleware(SeulementVisiteur::class)->group(function () {
    Route::post('/inscription', InscriptionController::class)
        ->middleware('throttle:inscription')
        ->name('inscription');

    Route::post('/connexion', [SessionController::class, 'store'])
        ->middleware('throttle:connexion')
        ->name('connexion');
});

// Réservées à l'apprenant connecté.
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/deconnexion', [SessionController::class, 'destroy'])->name('deconnexion');

    Route::get('/moi', [CompteController::class, 'show'])->name('moi');
    Route::delete('/moi', [CompteController::class, 'destroy'])->name('moi.supprimer');
});
