<?php

namespace App\Services;

use App\Models\Lecon;
use App\Models\User;
use App\Notifications\AvisInterne;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * Crée les notifications qui dépendent du temps, au moment où l'élève les consulte
 * (pas de tâche planifiée à faire tourner sur le serveur) :
 * - Premium qui se termine dans 7 jours ou moins (une fois par date de fin) ;
 * - nouvelles leçons publiées dans son parcours depuis la dernière vérification.
 *
 * « Premium activé » est créée à l'activation (voir Abonnement::booted).
 */
class Notifications
{
    /** Nombre de jours avant la fin du Premium à partir duquel on prévient. */
    public const JOURS_AVANT_FIN = 7;

    /** Les notifications lues sont effacées après ce nombre de jours. */
    public const JOURS_CONSERVATION = 90;

    public function __construct(private readonly User $user) {}

    public function actualiser(): void
    {
        if ($this->user->estAdmin()) {
            return;
        }

        $this->effacerAnciennes();
        $this->premiumQuiExpire();
        $this->nouvellesLecons();
    }

    /** Date AAAA-MM-JJ → « 31/12/2026 ». */
    public static function dateCourte(string $date): string
    {
        return Carbon::parse($date)->format('d/m/Y');
    }

    private function effacerAnciennes(): void
    {
        $this->user->notifications()
            ->whereNotNull('read_at')
            ->where('created_at', '<', now()->subDays(self::JOURS_CONSERVATION))
            ->delete();
    }

    private function premiumQuiExpire(): void
    {
        $fin = $this->user->premiumJusquAu();

        if ($fin === null || $fin > now()->addDays(self::JOURS_AVANT_FIN)->toDateString()) {
            return;
        }

        $dejaPrevenu = $this->duGenre(AvisInterne::PREMIUM_EXPIRE)
            ->contains(fn (DatabaseNotification $n) => ($n->data['fin'] ?? null) === $fin);

        if ($dejaPrevenu) {
            return;
        }

        $this->user->notify(new AvisInterne(
            AvisInterne::PREMIUM_EXPIRE,
            'Votre Premium se termine bientôt',
            'Votre accès Premium se termine le '.self::dateCourte($fin).'. Écrivez-nous pour le prolonger.',
            '/premium',
            ['fin' => $fin],
        ));
    }

    private function nouvellesLecons(): void
    {
        $parcours = $this->user->parcours;

        if ($parcours === null) {
            return;
        }

        // Point de départ enregistré sur le compte (voir la migration « verification_des_nouveautes »).
        $depuis = $this->user->nouveautes_verifiees_at ?? $this->user->created_at;
        $maintenant = now();

        $lecons = Lecon::query()
            ->where('publie', true)
            ->where('created_at', '>', $depuis)
            ->where('created_at', '<=', $maintenant)
            ->whereHas('chapitre', fn ($q) => $q->whereIn(
                'programme_id',
                $parcours->programmes()->select('programmes.id'),
            ))
            ->with('chapitre.programme.matiere')
            ->get();

        foreach ($lecons->groupBy('chapitre.programme_id') as $programmeId => $groupe) {
            $nombre = $groupe->count();
            $matiere = $groupe->first()->chapitre->programme->matiere->libelle;

            $this->user->notify(new AvisInterne(
                AvisInterne::NOUVELLES_LECONS,
                $nombre > 1 ? "{$nombre} nouvelles leçons en {$matiere}" : "Nouvelle leçon en {$matiere}",
                $nombre > 1
                    ? "{$nombre} leçons viennent d'être ajoutées à votre parcours."
                    : "« {$groupe->first()->titre} » vient d'être ajoutée à votre parcours.",
                "/matieres/{$programmeId}",
            ));
        }

        $this->user->forceFill(['nouveautes_verifiees_at' => $maintenant])->save();
    }

    /** @return Collection<int, DatabaseNotification> */
    private function duGenre(string $genre): Collection
    {
        return $this->user->notifications()
            ->where('type', AvisInterne::class)
            ->get()
            ->filter(fn (DatabaseNotification $n) => ($n->data['genre'] ?? null) === $genre)
            ->values();
    }
}
