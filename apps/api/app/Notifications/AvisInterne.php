<?php

namespace App\Notifications;

use Illuminate\Notifications\Notification;

/**
 * Notification affichée dans le site (cloche de l'en-tête) : jamais de SMS ni d'e-mail.
 *
 * Genres : « premium_active », « premium_expire », « nouvelles_lecons ».
 */
class AvisInterne extends Notification
{
    public const PREMIUM_ACTIVE = 'premium_active';

    public const PREMIUM_EXPIRE = 'premium_expire';

    public const NOUVELLES_LECONS = 'nouvelles_lecons';

    /**
     * @param  string  $lien  Chemin du site à ouvrir (ex. « /premium »).
     * @param  array<string, mixed>  $details  Données utiles pour éviter les doublons.
     */
    public function __construct(
        public readonly string $genre,
        public readonly string $titre,
        public readonly string $message,
        public readonly string $lien,
        public readonly array $details = [],
    ) {}

    /** @return list<string> */
    public function via(object $destinataire): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(object $destinataire): array
    {
        return [
            'genre' => $this->genre,
            'titre' => $this->titre,
            'message' => $this->message,
            'lien' => $this->lien,
            ...$this->details,
        ];
    }
}
