<?php

namespace App\Models;

use App\Notifications\AvisInterne;
use App\Services\Notifications;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Période Premium activée à la main par l'administrateur après un paiement
 * par mobile money. Expire d'elle-même : active seulement entre début et fin.
 */
#[Fillable(['user_id', 'formule', 'debut', 'fin', 'note'])]
class Abonnement extends Model
{
    public const FORMULES = ['mensuelle', 'annuelle'];

    protected $table = 'abonnements';

    /** @var array<string, string> */
    protected $casts = ['debut' => 'date', 'fin' => 'date'];

    /** L'élève est prévenu dans le site dès que l'administrateur active son Premium. */
    protected static function booted(): void
    {
        static::created(function (Abonnement $abonnement) {
            $fin = $abonnement->fin->toDateString();

            if ($fin < now()->toDateString() || $abonnement->user === null) {
                return;
            }

            $abonnement->user->notify(new AvisInterne(
                AvisInterne::PREMIUM_ACTIVE,
                'Votre Premium est activé',
                'Toutes les leçons et tous les exercices sont ouverts jusqu’au '.Notifications::dateCourte($fin).'.',
                '/catalogue',
                ['fin' => $fin],
            ));
        });
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @param  Builder<Abonnement>  $requete */
    public function scopeActif(Builder $requete): void
    {
        $aujourdhui = now()->toDateString();
        $requete->whereDate('debut', '<=', $aujourdhui)->whereDate('fin', '>=', $aujourdhui);
    }
}
