<?php

use App\Http\Controllers\HealthController;
use Illuminate\Support\Facades\Route;

// Toutes les routes de ce fichier sont automatiquement préfixées par /api.

Route::get('/health', HealthController::class)->name('health');
