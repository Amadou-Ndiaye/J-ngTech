<?php

namespace Tests\Concerns;

use Illuminate\Http\UploadedFile;

/**
 * Vraies images PNG pour les tests, fabriquées octet par octet
 * (sans l'extension GD, absente de certaines installations de PHP).
 */
trait FabriqueDesImages
{
    /**
     * @param  bool  $lourde  pixels aléatoires : le fichier ne se compresse pas (environ 3 octets par pixel)
     */
    protected function png(int $largeur = 40, int $hauteur = 30, string $nom = 'schema.png', bool $lourde = false): UploadedFile
    {
        $ligne = fn () => "\0".($lourde ? random_bytes($largeur * 3) : str_repeat("\xFF\xFF\xFF", $largeur));
        $pixels = '';
        for ($y = 0; $y < $hauteur; $y++) {
            $pixels .= $ligne();
        }

        $bloc = fn (string $type, string $donnees) => pack('N', strlen($donnees)).$type.$donnees
            .pack('N', crc32($type.$donnees));

        $contenu = "\x89PNG\r\n\x1a\n"
            .$bloc('IHDR', pack('NNCCCCC', $largeur, $hauteur, 8, 2, 0, 0, 0))
            .$bloc('IDAT', gzcompress($pixels, $lourde ? 0 : 9))
            .$bloc('IEND', '');

        return UploadedFile::fake()->createWithContent($nom, $contenu);
    }
}
