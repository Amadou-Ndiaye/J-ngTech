<?php

namespace App\Services;

use App\Models\Chapitre;
use App\Models\Exercice;
use App\Models\Lecture;
use App\Models\Programme;
use App\Models\Reglage;
use App\Models\Tentative;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Progression et recommandations (règles simples, explicables et testables).
 *
 * - Score d'un exercice : celui de la dernière tentative.
 * - Score d'un chapitre : moyenne des scores de ses exercices déjà faits.
 * - Score d'une matière : moyenne des scores de ses chapitres commencés.
 * - Maîtrise : « À revoir » sous le seuil bas, « Maîtrisé » à partir du seuil haut,
 *   « En cours » entre les deux (seuils réglables par l'administrateur).
 */
class Progression
{
    public const A_REVOIR = 'a_revoir';

    public const EN_COURS = 'en_cours';

    public const MAITRISE = 'maitrise';

    private int $seuilARevoir;

    private int $seuilMaitrise;

    /** @var Collection<int, int>|null score de la dernière tentative, par exercice */
    private ?Collection $derniersScores = null;

    public function __construct(private User $user)
    {
        $this->seuilARevoir = Reglage::valeur('seuil_a_revoir');
        $this->seuilMaitrise = Reglage::valeur('seuil_maitrise');
    }

    public function maitrise(?int $score): ?string
    {
        return match (true) {
            $score === null => null,
            $score < $this->seuilARevoir => self::A_REVOIR,
            $score >= $this->seuilMaitrise => self::MAITRISE,
            default => self::EN_COURS,
        };
    }

    public function scoreExercice(Exercice $exercice): ?int
    {
        return $this->derniersScores()->get($exercice->id);
    }

    public function scoreChapitre(Chapitre $chapitre): ?int
    {
        $scores = $chapitre->exercices()->where('publie', true)->pluck('id')
            ->map(fn (int $id) => $this->derniersScores()->get($id))
            ->filter(fn (?int $score) => $score !== null);

        return $scores->isEmpty() ? null : (int) round($scores->avg());
    }

    public function scoreMatiere(Programme $programme): ?int
    {
        $scores = $programme->chapitres
            ->map(fn (Chapitre $chapitre) => $this->scoreChapitre($chapitre))
            ->filter(fn (?int $score) => $score !== null);

        return $scores->isEmpty() ? null : (int) round($scores->avg());
    }

    /**
     * Recommandations pour les matières du parcours. Chacune donne sa raison.
     *
     * @return list<array{type: string, titre: string, raison: string, lien: array{page: string, id: int}}>
     */
    public function recommandations(): array
    {
        $parcours = $this->user->parcours;
        if ($parcours === null) {
            return [];
        }

        $programmes = $parcours->programmes()->with('chapitres')->get();
        $recos = $this->leconsAReprendre($programmes->pluck('id'));

        foreach ($programmes as $programme) {
            $chapitres = $programme->chapitres->values();

            foreach ($chapitres as $index => $chapitre) {
                $exercices = $chapitre->exercices()->where('publie', true)->get();
                $faits = $exercices->filter(fn (Exercice $e) => $this->scoreExercice($e) !== null);
                $score = $this->scoreChapitre($chapitre);

                if ($score !== null && $score < $this->seuilARevoir) {
                    $pire = $faits->sortBy(fn (Exercice $e) => $this->scoreExercice($e))->first();
                    $recos[] = [
                        'type' => 'revoir_chapitre',
                        'titre' => "Revoir le chapitre « {$chapitre->titre} »",
                        'raison' => "Score de {$this->scoreExercice($pire)} % au quiz « {$pire->titre} »",
                        'lien' => $this->lienDebutChapitre($chapitre, $programme),
                    ];
                }

                foreach ($faits as $exercice) {
                    $scoreExercice = $this->scoreExercice($exercice);
                    if ($scoreExercice < $this->seuilARevoir) {
                        $recos[] = [
                            'type' => 'refaire_exercice',
                            'titre' => "Refaire le quiz « {$exercice->titre} »",
                            'raison' => "Score de {$scoreExercice} % au dernier essai",
                            'lien' => ['page' => 'exercice', 'id' => $exercice->id],
                        ];
                    }
                }

                $suivant = $chapitres->get($index + 1);
                if ($score !== null && $score >= $this->seuilMaitrise && $suivant && ! $this->chapitreCommence($suivant)) {
                    $recos[] = [
                        'type' => 'chapitre_suivant',
                        'titre' => "Passer au chapitre « {$suivant->titre} »",
                        'raison' => "Chapitre « {$chapitre->titre} » maîtrisé ({$score} %)",
                        'lien' => $this->lienDebutChapitre($suivant, $programme),
                    ];
                }
            }
        }

        return $recos;
    }

    /**
     * @param  Collection<int, int>  $programmeIds
     * @return list<array{type: string, titre: string, raison: string, lien: array{page: string, id: int}}>
     */
    private function leconsAReprendre(Collection $programmeIds): array
    {
        return Lecture::query()
            ->where('user_id', $this->user->id)
            ->whereNull('terminee_at')
            ->whereHas('lecon', fn ($q) => $q->where('publie', true)
                ->whereHas('chapitre', fn ($c) => $c->whereIn('programme_id', $programmeIds)))
            ->with('lecon')
            ->latest('updated_at')
            ->get()
            ->map(fn (Lecture $lecture) => [
                'type' => 'reprendre_lecon',
                'titre' => "Reprendre la leçon « {$lecture->lecon->titre} »",
                'raison' => 'Leçon commencée le '.$lecture->created_at->format('d/m/Y').', non terminée',
                'lien' => ['page' => 'lecon', 'id' => $lecture->lecon_id],
            ])
            ->all();
    }

    /** @return array{page: string, id: int} */
    private function lienDebutChapitre(Chapitre $chapitre, Programme $programme): array
    {
        $premiereLecon = $chapitre->lecons()->where('publie', true)->value('id');

        return $premiereLecon
            ? ['page' => 'lecon', 'id' => $premiereLecon]
            : ['page' => 'matiere', 'id' => $programme->id];
    }

    private function chapitreCommence(Chapitre $chapitre): bool
    {
        $exercices = $chapitre->exercices()->pluck('id');
        $lecons = $chapitre->lecons()->pluck('id');

        return $exercices->contains(fn (int $id) => $this->derniersScores()->has($id))
            || Lecture::where('user_id', $this->user->id)->whereIn('lecon_id', $lecons)->exists();
    }

    /** @return Collection<int, int> */
    private function derniersScores(): Collection
    {
        return $this->derniersScores ??= Tentative::query()
            ->where('user_id', $this->user->id)
            ->orderBy('id')
            ->get(['exercice_id', 'score'])
            ->mapWithKeys(fn (Tentative $t) => [$t->exercice_id => $t->score]);
    }
}
