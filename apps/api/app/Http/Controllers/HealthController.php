<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Indique si l'API fonctionne et si elle accède à la base de données.
 * Utilisé par le front Angular pour vérifier la liaison front ↔ API.
 */
class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $baseOk = $this->baseDeDonneesAccessible();

        return response()->json(
            [
                'status' => $baseOk ? 'ok' : 'error',
                'app' => config('app.name'),
                'database' => $baseOk ? 'ok' : 'error',
            ],
            $baseOk ? 200 : 503,
        );
    }

    private function baseDeDonneesAccessible(): bool
    {
        try {
            DB::connection()->getPdo();

            return true;
        } catch (Throwable $exception) {
            // Le détail de l'erreur reste dans les journaux, jamais dans la réponse publique.
            Log::error('Base de données inaccessible', ['exception' => $exception->getMessage()]);

            return false;
        }
    }
}
