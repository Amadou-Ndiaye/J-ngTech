<?php

namespace App\Http\Controllers;

use App\Support\CoursPublic;
use Illuminate\Http\JsonResponse;

/**
 * Catalogue public des cours (page « Catalogue », accessible aux visiteurs).
 *
 * Tous les cours ayant au moins une leçon publiée, avec leurs totaux et le nombre
 * de leçons accessibles en version gratuite (voir CoursPublic).
 * Le filtrage, la recherche et la pagination se font côté site.
 */
class CatalogueCoursController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => CoursPublic::tous()]);
    }
}
