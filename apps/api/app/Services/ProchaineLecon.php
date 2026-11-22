<?php

namespace App\Services;

use App\Models\Chapitre;
use App\Models\Lecon;
use App\Models\Lecture;
use App\Models\Programme;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * La leçon à proposer en haut de « Mes cours » :
 * - « reprendre » : la dernière leçon ouverte, si elle n'est pas terminée ;
 * - « continuer » : sinon, la leçon suivante du même chapitre (ouverte à l'apprenant) ;
 * - « commencer » : pour un nouvel apprenant, la première leçon ouverte de ses matières.
 */
class ProchaineLecon
{
    public function __construct(private User $user, private AccesContenu $acces) {}

    /**
     * @param  Collection<int, Programme>  $programmes  matières du parcours, dans l'ordre d'affichage
     * @return array{type: string, lecon_id: int, titre: string, matiere: string, chapitre: string}|null
     */
    public function pour(Collection $programmes): ?array
    {
        $derniere = Lecture::query()
            ->where('user_id', $this->user->id)
            ->whereHas('lecon', fn ($q) => $q->where('publie', true)
                ->whereHas('chapitre', fn ($c) => $c->whereIn('programme_id', $programmes->pluck('id'))))
            ->with('lecon.chapitre')
            ->latest('updated_at')
            ->latest('id')
            ->first();

        if ($derniere === null) {
            return $this->premiere($programmes);
        }

        $lecon = $derniere->lecon;
        if ($derniere->terminee_at === null && $this->acces->leconOuverte($lecon)) {
            return $this->presenter('reprendre', $lecon, $programmes);
        }

        $suivante = $this->suivanteNonTerminee($lecon->chapitre, $lecon);

        return $suivante ? $this->presenter('continuer', $suivante, $programmes) : null;
    }

    /** @param  Collection<int, Programme>  $programmes */
    private function premiere(Collection $programmes): ?array
    {
        foreach ($programmes as $programme) {
            foreach ($programme->chapitres as $chapitre) {
                $lecon = $this->acces->lecons($chapitre)->firstWhere('ouverte', true);
                if ($lecon) {
                    return $this->presenter('commencer', $lecon, $programmes);
                }
            }
        }

        return null;
    }

    /**
     * Première leçon ouverte et non terminée après la leçon courante :
     * d'abord dans son chapitre, puis dans les chapitres suivants de la matière.
     */
    private function suivanteNonTerminee(Chapitre $chapitre, Lecon $courante): ?Lecon
    {
        $terminees = Lecture::where('user_id', $this->user->id)
            ->whereNotNull('terminee_at')
            ->pluck('lecon_id');
        $disponible = fn (Lecon $l) => $l->getAttribute('ouverte') && ! $terminees->contains($l->id);

        $dansLeChapitre = $this->acces->lecons($chapitre)
            ->skipUntil(fn (Lecon $l) => $l->id === $courante->id)
            ->skip(1)
            ->first($disponible);
        if ($dansLeChapitre) {
            return $dansLeChapitre;
        }

        $chapitresSuivants = $chapitre->programme->chapitres
            ->skipUntil(fn (Chapitre $c) => $c->id === $chapitre->id)
            ->skip(1);
        foreach ($chapitresSuivants as $suivant) {
            $lecon = $this->acces->lecons($suivant)->first($disponible);
            if ($lecon) {
                return $lecon;
            }
        }

        return null;
    }

    /** @param  Collection<int, Programme>  $programmes */
    private function presenter(string $type, Lecon $lecon, Collection $programmes): array
    {
        $chapitre = $lecon->chapitre;

        return [
            'type' => $type,
            'lecon_id' => $lecon->id,
            'titre' => $lecon->titre,
            'matiere' => $programmes->firstWhere('id', $chapitre->programme_id)?->matiere->libelle ?? '',
            'chapitre' => $chapitre->titre,
        ];
    }
}
