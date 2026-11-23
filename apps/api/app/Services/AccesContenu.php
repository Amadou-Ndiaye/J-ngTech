<?php

namespace App\Services;

use App\Models\Chapitre;
use App\Models\Exercice;
use App\Models\Lecon;
use App\Models\Programme;
use App\Models\Reglage;
use App\Models\Sujet;
use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Collection;

/**
 * Qui peut voir quoi (règles appliquées par l'API, jamais seulement par Angular).
 *
 * - Un apprenant ne voit que les matières de son parcours.
 * - Seuls les contenus publiés sont visibles.
 * - Version gratuite : dans chaque chapitre, les N premières leçons et les M premiers
 *   exercices non marqués Premium (N et M réglables par l'administrateur).
 * - Premium actif (ou administrateur) : tout est ouvert, corrigés détaillés compris.
 */
class AccesContenu
{
    private bool $toutOuvert;

    private ?int $limiteLecons = null;

    private ?int $limiteExercices = null;

    public function __construct(private User $user)
    {
        $this->toutOuvert = $user->estAdmin() || $user->estPremium();
    }

    public function toutOuvert(): bool
    {
        return $this->toutOuvert;
    }

    /** Les corrigés détaillés (explications) sont réservés au Premium. */
    public function corrigesDetailles(): bool
    {
        return $this->toutOuvert;
    }

    public function programmeDuParcours(Programme $programme): bool
    {
        if ($this->user->estAdmin()) {
            return true;
        }

        $parcours = $this->user->parcours;

        return $parcours !== null && $parcours->programmes()->whereKey($programme->id)->exists();
    }

    /**
     * Leçons publiées du chapitre, chacune avec un attribut « ouverte ».
     *
     * @return Collection<int, Lecon>
     */
    public function lecons(Chapitre $chapitre): Collection
    {
        $limite = $this->limiteLecons ??= Reglage::valeur('lecons_gratuites_par_chapitre');

        return $chapitre->lecons()->where('publie', true)->withCount('documents')->get()
            ->values()
            ->each(fn (Lecon $lecon, int $rang) => $lecon->setAttribute(
                'ouverte',
                $this->toutOuvert || (! $lecon->premium && $rang < $limite),
            ));
    }

    /**
     * Exercices publiés (avec au moins une question), chacun avec un attribut « ouvert ».
     *
     * @return Collection<int, Exercice>
     */
    public function exercices(Chapitre $chapitre): Collection
    {
        $limite = $this->limiteExercices ??= Reglage::valeur('exercices_gratuits_par_chapitre');

        return $chapitre->exercices()->where('publie', true)->has('questions')->get()
            ->values()
            ->each(fn (Exercice $exercice, int $rang) => $exercice->setAttribute(
                'ouvert',
                $this->toutOuvert || (! $exercice->premium && $rang < $limite),
            ));
    }

    /** Arrête la requête si l'apprenant ne peut pas lire cette leçon. */
    public function autoriserLecon(Lecon $lecon): void
    {
        $this->autoriser($lecon->publie, $lecon->chapitre->programme, fn () => $this->leconOuverte($lecon));
    }

    /** Arrête la requête si l'apprenant ne peut pas faire cet exercice. */
    public function autoriserExercice(Exercice $exercice): void
    {
        $this->autoriser($exercice->publie, $exercice->chapitre->programme, fn () => $this->exerciceOuvert($exercice));
    }

    /** Sujets d'entraînement aux examens : réservés au Premium. */
    public function autoriserSujet(Sujet $sujet): void
    {
        $this->autoriser($sujet->publie, $sujet->programme, fn () => $this->toutOuvert);
    }

    private function autoriser(bool $publie, Programme $programme, callable $ouvert): void
    {
        if (! $publie && ! $this->user->estAdmin()) {
            throw new HttpResponseException(response()->json(['message' => 'Contenu introuvable.'], 404));
        }
        if (! $this->programmeDuParcours($programme)) {
            throw new HttpResponseException(response()->json([
                'message' => 'Ce contenu ne fait pas partie de votre parcours.',
            ], 403));
        }
        if (! $this->user->estAdmin() && ! $ouvert()) {
            throw new HttpResponseException(response()->json([
                'message' => 'Ce contenu est réservé aux abonnés Premium.',
                'premium' => true,
            ], 403));
        }
    }

    public function leconOuverte(Lecon $lecon): bool
    {
        return (bool) $this->lecons($lecon->chapitre)->firstWhere('id', $lecon->id)?->getAttribute('ouverte');
    }

    public function exerciceOuvert(Exercice $exercice): bool
    {
        return (bool) $this->exercices($exercice->chapitre)->firstWhere('id', $exercice->id)?->getAttribute('ouvert');
    }
}
