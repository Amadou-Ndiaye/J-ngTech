<?php

namespace App\Http\Controllers;

use App\Support\CoursPublic;
use Illuminate\Http\JsonResponse;

/**
 * Cours mis en avant sur la page d'accueil (accessible aux visiteurs).
 *
 * - populaires : les cours suivis par le plus d'apprenants. Tant que personne n'a
 *   ouvert de leçon, ce sont les cours les plus fournis, et `selon_les_apprenants`
 *   vaut false : le site ne parle alors pas de « cours populaires ».
 * - gratuits : les cours dont toutes les leçons publiées sont gratuites.
 *
 * Aucun chiffre de fréquentation n'est renvoyé, seulement l'ordre.
 */
class CoursController extends Controller
{
    private const NOMBRE_MAXIMUM = 6;

    public function __invoke(): JsonResponse
    {
        $cours = CoursPublic::tous();
        $apprenants = CoursPublic::apprenantsParCours();
        $suivis = $cours->filter(fn (array $c) => ($apprenants[$c['id']] ?? 0) > 0);
        $selonLesApprenants = $suivis->isNotEmpty();

        $populaires = ($selonLesApprenants ? $suivis : $cours)
            ->sortBy([
                fn (array $a, array $b) => ($apprenants[$b['id']] ?? 0) <=> ($apprenants[$a['id']] ?? 0),
                fn (array $a, array $b) => $b['lecons'] <=> $a['lecons'],
                fn (array $a, array $b) => $a['id'] <=> $b['id'],
            ])
            ->take(self::NOMBRE_MAXIMUM)
            ->values();

        $gratuits = $cours
            ->filter(fn (array $c) => $c['lecons_gratuites'] >= $c['lecons'])
            ->sortBy([
                fn (array $a, array $b) => $b['lecons'] <=> $a['lecons'],
                fn (array $a, array $b) => $a['id'] <=> $b['id'],
            ])
            ->take(self::NOMBRE_MAXIMUM)
            ->values();

        return response()->json(['data' => [
            'populaires' => $populaires,
            'selon_les_apprenants' => $selonLesApprenants,
            'gratuits' => $gratuits,
        ]]);
    }
}
