<?php

namespace App\Support;

use App\Models\Chapitre;
use App\Models\Lecon;
use App\Models\Programme;
use App\Models\Reglage;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Cours présentés aux visiteurs (accueil et catalogue public).
 * Aucun contenu de leçon : seulement des titres et des totaux.
 */
class CoursPublic
{
    /**
     * Tous les cours ayant au moins une leçon publiée, avec leurs totaux.
     *
     * @return Collection<int, array<string, mixed>>
     */
    public static function tous(): Collection
    {
        $publie = fn (Builder $requete) => $requete->where('publie', true);
        $limite = Reglage::valeur('lecons_gratuites_par_chapitre');

        return Programme::query()
            ->with([
                'matiere',
                'niveau.cycle',
                'serie',
                // Leçons publiées, dans l'ordre du chapitre (tri défini dans Chapitre::lecons()).
                'chapitres.lecons' => fn ($requete) => $requete
                    ->where('publie', true)
                    ->select(['id', 'chapitre_id', 'premium', 'ordre']),
            ])
            ->whereHas('lecons', $publie)
            ->withCount(['chapitres', 'lecons' => $publie, 'exercices' => $publie])
            ->orderBy('niveau_id')
            ->orderBy('id')
            ->get()
            ->map(fn (Programme $programme) => self::presenter($programme, $limite));
    }

    /**
     * Nombre d'apprenants (hors administrateurs) ayant ouvert au moins une leçon, par cours.
     *
     * @return Collection<int, int> programme_id => nombre
     */
    public static function apprenantsParCours(): Collection
    {
        return DB::table('lectures')
            ->join('lecons', 'lecons.id', '=', 'lectures.lecon_id')
            ->join('chapitres', 'chapitres.id', '=', 'lecons.chapitre_id')
            ->join('users', 'users.id', '=', 'lectures.user_id')
            ->where('users.role', User::ROLE_APPRENANT)
            ->groupBy('chapitres.programme_id')
            ->selectRaw('chapitres.programme_id as programme_id, count(distinct lectures.user_id) as nombre')
            ->pluck('nombre', 'programme_id')
            ->map(fn ($nombre) => (int) $nombre);
    }

    /** @return array<string, mixed> */
    private static function presenter(Programme $programme, int $limite): array
    {
        // Même règle que AccesContenu : dans chaque chapitre, les N premières leçons non Premium.
        $gratuites = $programme->chapitres->sum(
            fn (Chapitre $chapitre) => $chapitre->lecons
                ->values()
                ->filter(fn (Lecon $lecon, int $rang) => ! $lecon->premium && $rang < $limite)
                ->count()
        );

        return [
            'id' => $programme->id,
            'matiere' => $programme->matiere->libelle,
            'niveau' => $programme->niveau->libelle,
            'serie' => $programme->serie?->code,
            'semestre' => $programme->semestre,
            'cycle' => $programme->niveau->cycle->code,
            'chapitres' => $programme->chapitres_count,
            'lecons' => $programme->lecons_count,
            'lecons_gratuites' => $gratuites,
            'exercices' => $programme->exercices_count,
        ];
    }
}
