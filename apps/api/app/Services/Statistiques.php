<?php

namespace App\Services;

use App\Models\Chapitre;
use App\Models\Exercice;
use App\Models\Programme;
use App\Models\Tentative;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Statistiques de progression détaillées (Premium, cahier des charges 7.B).
 * Uniquement à partir de ce que l'élève a fait : leçons lues et essais aux quiz.
 */
class Statistiques
{
    /** Nombre de semaines montrées dans l'activité. */
    public const SEMAINES = 8;

    /** @var Collection<int, Tentative> */
    private Collection $tentatives;

    /** @var Collection<int, CarbonImmutable> date de fin de lecture, par leçon */
    private Collection $terminees;

    public function __construct(private User $user, private Progression $progression)
    {
        $this->tentatives = $user->tentatives()->orderBy('id')->get(['id', 'exercice_id', 'score', 'created_at']);
        $this->terminees = $user->lectures()->whereNotNull('terminee_at')->pluck('terminee_at', 'lecon_id')
            ->map(fn ($date) => CarbonImmutable::parse($date));
    }

    /** @param  Collection<int, Programme>  $programmes */
    public function tout(Collection $programmes): array
    {
        return [
            'resume' => $this->resume(),
            'semaines' => $this->semaines(),
            'matieres' => $programmes->map(fn (Programme $p) => $this->matiere($p))->values()->all(),
            'evolution' => $this->evolution(),
        ];
    }

    /** Chiffres clés. */
    private function resume(): array
    {
        $derniers = $this->tentatives->groupBy('exercice_id')->map(fn (Collection $t) => $t->last()->score);
        $depuis = CarbonImmutable::today()->subDays(29);
        $jours = $this->tentatives->pluck('created_at')
            ->merge($this->terminees->values())
            ->filter(fn ($date) => $date->greaterThanOrEqualTo($depuis))
            ->map(fn ($date) => $date->toDateString())
            ->unique();

        return [
            'lecons_terminees' => $this->terminees->count(),
            'quiz_faits' => $derniers->count(),
            'essais' => $this->tentatives->count(),
            'score_moyen' => $derniers->isEmpty() ? null : (int) round($derniers->avg()),
            'jours_actifs_30' => $jours->count(),
        ];
    }

    /** Leçons terminées et essais de quiz, semaine par semaine (du lundi au dimanche). */
    private function semaines(): array
    {
        $lundi = CarbonImmutable::today()->startOfWeek();

        return collect(range(self::SEMAINES - 1, 0))->map(function (int $recul) use ($lundi) {
            $debut = $lundi->subWeeks($recul);
            $fin = $debut->addWeek();
            $dans = fn ($date) => $date->greaterThanOrEqualTo($debut) && $date->lessThan($fin);

            return [
                'debut' => $debut->toDateString(),
                'lecons' => $this->terminees->filter($dans)->count(),
                'essais' => $this->tentatives->filter(fn (Tentative $t) => $dans($t->created_at))->count(),
            ];
        })->all();
    }

    /** Détail d'une matière : avancement, quiz, chapitres par niveau de maîtrise. */
    private function matiere(Programme $programme): array
    {
        $chapitres = $programme->chapitres;
        $lecons = $chapitres->flatMap(fn (Chapitre $c) => $c->lecons->where('publie', true));
        $exercices = $chapitres->flatMap(fn (Chapitre $c) => $c->exercices->where('publie', true));
        $faits = $this->tentatives->pluck('exercice_id')->unique();
        $score = $this->progression->scoreMatiere($programme);

        $maitrises = $chapitres
            ->map(fn (Chapitre $c) => $this->progression->maitrise($this->progression->scoreChapitre($c)))
            ->countBy(fn (?string $m) => $m ?? 'non_commence');

        return [
            'id' => $programme->id,
            'libelle' => $programme->matiere->libelle,
            'score' => $score,
            'maitrise' => $this->progression->maitrise($score),
            'lecons_terminees' => $lecons->filter(fn ($l) => $this->terminees->has($l->id))->count(),
            'nombre_lecons' => $lecons->count(),
            'quiz_faits' => $exercices->filter(fn (Exercice $e) => $faits->contains($e->id))->count(),
            'nombre_quiz' => $exercices->count(),
            'chapitres' => [
                Progression::MAITRISE => $maitrises->get(Progression::MAITRISE, 0),
                Progression::EN_COURS => $maitrises->get(Progression::EN_COURS, 0),
                Progression::A_REVOIR => $maitrises->get(Progression::A_REVOIR, 0),
                'non_commence' => $maitrises->get('non_commence', 0),
            ],
        ];
    }

    /** Quiz faits plusieurs fois : premier et dernier score, meilleur score. Les plus récents d'abord. */
    private function evolution(): array
    {
        $titres = Exercice::whereIn('id', $this->tentatives->pluck('exercice_id')->unique())->pluck('titre', 'id');

        return $this->tentatives->groupBy('exercice_id')
            ->filter(fn (Collection $essais) => $essais->count() > 1)
            ->sortByDesc(fn (Collection $essais) => $essais->last()->id)
            ->map(fn (Collection $essais, int $id) => [
                'exercice_id' => $id,
                'titre' => $titres->get($id),
                'essais' => $essais->count(),
                'premier' => $essais->first()->score,
                'dernier' => $essais->last()->score,
                'meilleur' => $essais->max('score'),
            ])
            ->values()
            ->all();
    }
}
