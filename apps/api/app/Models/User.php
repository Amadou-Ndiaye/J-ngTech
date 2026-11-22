<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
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
    'email',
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
            'nouveautes_verifiees_at' => 'datetime',
        ];
    }

    /** @return HasOne<Parcours, $this> */
    public function parcours(): HasOne
    {
        return $this->hasOne(Parcours::class);
    }

    /** @return HasMany<Abonnement, $this> */
    public function abonnements(): HasMany
    {
        return $this->hasMany(Abonnement::class);
    }

    /**
     * Parcours passés, du plus récent au plus ancien.
     *
     * @return HasMany<ParcoursHistorique, $this>
     */
    public function historique(): HasMany
    {
        return $this->hasMany(ParcoursHistorique::class)->latest('au')->latest('id');
    }

    /** @return HasMany<Tentative, $this> */
    public function tentatives(): HasMany
    {
        return $this->hasMany(Tentative::class);
    }

    /** @return HasMany<Lecture, $this> */
    public function lectures(): HasMany
    {
        return $this->hasMany(Lecture::class);
    }

    /** Premium actif aujourd'hui (il expire automatiquement à la date de fin). */
    public function estPremium(): bool
    {
        return $this->abonnements()->actif()->exists();
    }

    /** Dernier jour de Premium (AAAA-MM-JJ), ou null sans abonnement actif. */
    public function premiumJusquAu(): ?string
    {
        $fin = $this->abonnements()->actif()->max('fin');

        return $fin ? substr((string) $fin, 0, 10) : null;
    }

    /** Ce qui permet de reconnaître le compte : le téléphone, sinon l'e-mail. */
    public function contact(): string
    {
        return $this->telephone ?? $this->email ?? '';
    }

    public function estAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }
}
