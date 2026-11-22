<?php

use Illuminate\Support\Facades\Route;

// JàngTech utilise Laravel uniquement comme API : l'interface est servie par Angular (apps/web).
Route::get('/', fn () => response()->json([
    'app' => config('app.name'),
    'sante' => url('/api/health'),
]));
