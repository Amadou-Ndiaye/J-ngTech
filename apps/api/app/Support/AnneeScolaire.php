<?php

namespace App\Support;

use Illuminate\Support\Carbon;

/**
 * Année scolaire (ou académique) au format « 2026-2027 ».
 * Au Sénégal, la rentrée a lieu en octobre : dès le 1er septembre, on propose la nouvelle année.
 */
final class AnneeScolaire
{
    /** Mois à partir duquel on passe à l'année scolaire suivante. */
    private const MOIS_DE_BASCULE = 9;

    public static function courante(?Carbon $date = null): string
    {
        $date ??= now();
        $debut = $date->month >= self::MOIS_DE_BASCULE ? $date->year : $date->year - 1;

        return $debut.'-'.($debut + 1);
    }

    /**
     * Les années qu'un apprenant peut choisir pour son parcours actuel :
     * la précédente (fin d'année, rattrapage), la courante et la suivante (inscription anticipée).
     *
     * @return list<string>
     */
    public static function choixPossibles(): array
    {
        $debut = (int) substr(self::courante(), 0, 4);

        return array_map(fn (int $annee) => $annee.'-'.($annee + 1), [$debut - 1, $debut, $debut + 1]);
    }
}
