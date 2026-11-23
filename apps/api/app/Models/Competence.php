<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Compétence visée par une matière à un niveau (ligne de programme). */
#[Fillable(['programme_id', 'code', 'libelle', 'source', 'ordre'])]
class Competence extends Model
{
    /** @var array<string, string> */
    protected $casts = ['ordre' => 'integer'];

    /** @return BelongsTo<Programme, $this> */
    public function programme(): BelongsTo
    {
        return $this->belongsTo(Programme::class);
    }

    /** @return array{code: ?string, libelle: string} */
    public function presenter(): array
    {
        return ['code' => $this->code, 'libelle' => $this->libelle];
    }
}
