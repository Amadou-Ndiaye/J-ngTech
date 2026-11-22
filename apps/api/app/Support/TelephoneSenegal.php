<?php

namespace App\Support;

/**
 * Numéros de téléphone mobiles sénégalais.
 *
 * Accepte par exemple « 77 123 45 67 », « 771234567 », « +221 77 123 45 67 »
 * ou « 00221771234567 », et les enregistre toujours au format « +221771234567 ».
 */
final class TelephoneSenegal
{
    private const INDICATIF = '+221';

    /**
     * Renvoie le numéro au format international, ou null s'il n'est pas valide.
     */
    public static function normaliser(?string $saisie): ?string
    {
        if ($saisie === null) {
            return null;
        }

        // On retire les espaces, points, tirets et parenthèses.
        $chiffres = preg_replace('/[\s.\-()]/', '', $saisie) ?? '';

        // On retire l'indicatif du Sénégal s'il est présent.
        $chiffres = preg_replace('/^(\+221|00221)/', '', $chiffres) ?? '';

        // Numéro mobile : 9 chiffres commençant par 7.
        if (preg_match('/^7\d{8}$/', $chiffres) !== 1) {
            return null;
        }

        return self::INDICATIF.$chiffres;
    }
}
