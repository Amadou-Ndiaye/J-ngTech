<?php

namespace Tests\Unit;

use App\Support\TelephoneSenegal;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class TelephoneSenegalTest extends TestCase
{
    /**
     * @return array<string, array{string}>
     */
    public static function numerosValides(): array
    {
        return [
            'chiffres collés' => ['771234567'],
            'avec espaces' => ['77 123 45 67'],
            'avec points' => ['77.123.45.67'],
            'avec tirets' => ['77-123-45-67'],
            'avec +221' => ['+221 77 123 45 67'],
            'avec 00221' => ['00221771234567'],
        ];
    }

    #[DataProvider('numerosValides')]
    public function test_un_numero_mobile_valide_est_normalise(string $saisie): void
    {
        $this->assertSame('+221771234567', TelephoneSenegal::normaliser($saisie));
    }

    /**
     * @return array<string, array{string}>
     */
    public static function numerosInvalides(): array
    {
        return [
            'fixe (33)' => ['33 123 45 67'],
            'trop court' => ['77 123 45 6'],
            'trop long' => ['77 123 45 678'],
            'lettres' => ['77 abc 45 67'],
            'autre pays' => ['+33 6 12 34 56 78'],
            'vide' => [''],
        ];
    }

    #[DataProvider('numerosInvalides')]
    public function test_un_numero_invalide_renvoie_null(string $saisie): void
    {
        $this->assertNull(TelephoneSenegal::normaliser($saisie));
    }
}
