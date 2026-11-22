<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Une leçon ouverte par un apprenant, terminée ou non. */
#[Fillable(['user_id', 'lecon_id', 'terminee_at'])]
class Lecture extends Model
{
    protected $table = 'lectures';

    /** @var array<string, string> */
    protected $casts = ['terminee_at' => 'datetime'];

    /** @return BelongsTo<Lecon, $this> */
    public function lecon(): BelongsTo
    {
        return $this->belongsTo(Lecon::class);
    }
}
