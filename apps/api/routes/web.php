<?php

use App\Http\Controllers\DocumentController;
use App\Http\Controllers\ImageController;
use App\Http\Controllers\SujetController;
use App\Http\Middleware\OuvertureDansUnOnglet;
use Illuminate\Support\Facades\Route;

// JàngTech utilise Laravel uniquement comme API : l'interface est servie par Angular (apps/web).
Route::get('/', fn () => response()->json([
    'app' => config('app.name'),
    'sante' => url('/api/health'),
]));

// Fichiers de l'élève (PDF, images de leçon). Groupe « web » : l'élève est reconnu par son
// cookie de session même quand le lien est ouvert sans passer par le site (favori, historique,
// lien partagé), ce que le mode API de Sanctum refuse faute d'en-tête Referer.
// Lecture seule ; les règles d'accès (parcours, Premium) restent celles des contrôleurs.
Route::prefix('api')->middleware([OuvertureDansUnOnglet::class, 'auth:web'])->group(function () {
    Route::get('/documents/{document}', DocumentController::class)->name('document');
    Route::get('/images/{image}', ImageController::class)->name('image');
    Route::get('/sujets/{sujet}/pdf/{piece}', [SujetController::class, 'pdf'])->name('sujet.pdf');
});
