<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/**
 * Utilisateur de JàngTech : un apprenant (élève ou étudiant) ou l'administrateur.
 */
#[Fillable([
    'prenom',
    'nom',
    'telephone',
    'password',
    'est_mineur',
    'telephone_parent',
    'accord_parental_at',
    'cgu_acceptees_at',
])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    public const ROLE_APPRENANT = 'apprenant';

    public const ROLE_ADMIN = 'admin';

    /**
     * Le rôle n'est volontairement pas « fillable » : un apprenant ne doit jamais
     * pouvoir se déclarer administrateur en l'envoyant dans un formulaire.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'role' => self::ROLE_APPRENANT,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'est_mineur' => 'boolean',
            'accord_parental_at' => 'datetime',
            'cgu_acceptees_at' => 'datetime',
        ];
    }

    /** @return HasOne<Parcours, $this> */
    public function parcours(): HasOne
    {
        return $this->hasOne(Parcours::class);
    }

    public function estAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }
}
