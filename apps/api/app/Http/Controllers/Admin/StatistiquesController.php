<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Abonnement;
use App\Models\Lecture;
use App\Models\Tentative;
use App\Models\User;
use Illuminate\Http\JsonResponse;

/** Statistiques simples : inscrits, activité, abonnements. */
class StatistiquesController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $ilYa7Jours = now()->subDays(7);

        $actifs = Tentative::where('created_at', '>=', $ilYa7Jours)->pluck('user_id')
            ->merge(Lecture::where('updated_at', '>=', $ilYa7Jours)->pluck('user_id'))
            ->unique()
            ->count();

        return response()->json(['data' => [
            'inscrits' => User::where('role', User::ROLE_APPRENANT)->count(),
            'inscrits_7_jours' => User::where('role', User::ROLE_APPRENANT)->where('created_at', '>=', $ilYa7Jours)->count(),
            'actifs_7_jours' => $actifs,
            'exercices_faits_7_jours' => Tentative::where('created_at', '>=', $ilYa7Jours)->count(),
            'premium_actifs' => Abonnement::actif()->distinct('user_id')->count('user_id'),
        ]]);
    }
}
