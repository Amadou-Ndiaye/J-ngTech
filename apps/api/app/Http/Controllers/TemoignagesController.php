<?php

namespace App\Http\Controllers;

use App\Models\Temoignage;
use Illuminate\Http\JsonResponse;

/**
 * Témoignages publiés, pour l'accueil.
 * Seuls le prénom, la classe et le texte sont envoyés (jamais les informations d'accord).
 */
class TemoignagesController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $temoignages = Temoignage::where('publie', true)
            ->orderBy('ordre')
            ->orderBy('id')
            ->get(['id', 'prenom', 'classe', 'texte']);

        return response()->json(['data' => $temoignages]);
    }
}
