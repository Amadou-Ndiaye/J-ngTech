<?php

namespace App\Models;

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
