<?php

namespace Tests\Feature\Admin;

use App\Models\Chapitre;
use App\Models\Image;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Programme;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\FabriqueDesImages;

/** Administration : schémas et images des leçons. */
class ImagesAdminTest extends AdminTestCase
{
    use FabriqueDesImages;

    private Lecon $lecon;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(Image::DISQUE);

        $programme = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Mathématiques'])->id,
            'niveau_id' => $this->niveau('3e')->id,
        ]);
        $chapitre = Chapitre::create(['programme_id' => $programme->id, 'titre' => 'Géométrie', 'ordre' => 1]);
        $this->lecon = Lecon::create([
            'chapitre_id' => $chapitre->id,
            'titre' => 'Le triangle',
            'ordre' => 1,
            'contenu' => 'Texte',
            'statut' => 'demonstration',
            'publie' => true,
        ]);
    }

    /** @param  array<string, mixed>  $donnees */
    private function envoyer(array $donnees, ?int $id = null)
    {
        $url = $id ? "/api/admin/images/{$id}" : '/api/admin/images';
        $champs = $id ? ['_method' => 'PUT', ...$donnees] : $donnees;

        return $this->post($url, $champs, ['Accept' => 'application/json']);
    }

    private function donnees(array $autres = []): array
    {
        return [
            'lecon_id' => $this->lecon->id,
            'description' => 'Triangle ABC rectangle en A',
            'legende' => 'Figure 1',
            ...$autres,
        ];
    }

    public function test_envoyer_une_image(): void
    {
        $reponse = $this->envoyer($this->donnees(['fichier' => $this->png(400, 300)]))
            ->assertCreated()
            ->assertJsonPath('data.description', 'Triangle ABC rectangle en A')
            ->assertJsonPath('data.lecon', 'Géométrie · Le triangle')
            ->assertJsonPath('data.largeur', 400)
            ->assertJsonPath('data.hauteur', 300);

        $image = Image::findOrFail($reponse->json('data.id'));
        $reponse->assertJsonPath('data.code', "[[image {$image->id}]]");
        $this->assertSame('image/png', $image->type);
        Storage::disk(Image::DISQUE)->assertExists($image->chemin);
    }

    public function test_description_et_fichier_obligatoires(): void
    {
        $this->envoyer(['lecon_id' => $this->lecon->id])
            ->assertUnprocessable()
            ->assertJsonPath('errors.description.0', 'Décrivez l’image : ce texte est lu aux élèves qui ne la voient pas.')
            ->assertJsonPath('errors.fichier.0', 'Choisissez l’image à envoyer.');
    }

    public function test_seuls_jpg_png_et_webp_sont_acceptes(): void
    {
        $svg = UploadedFile::fake()->createWithContent(
            'schema.svg',
            '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
        );
        $pdf = UploadedFile::fake()->createWithContent('fiche.pdf', '%PDF-1.4 contenu');

        foreach ([$svg, $pdf] as $fichier) {
            $this->envoyer($this->donnees(['fichier' => $fichier]))
                ->assertUnprocessable()
                ->assertJsonPath('errors.fichier.0', 'L’image doit être au format JPG, PNG ou WebP.');
        }
        $this->assertSame(0, Image::count());
    }

    public function test_image_trop_lourde_ou_trop_grande_refusee(): void
    {
        // 400 × 300 pixels aléatoires : environ 360 Ko, au-delà des 300 Ko permis.
        $this->envoyer($this->donnees(['fichier' => $this->png(400, 300, lourde: true)]))
            ->assertUnprocessable()
            ->assertJsonFragment(['L’image est trop lourde (300 Ko au maximum). Réduisez-la ou compressez-la avant de l’envoyer.']);

        $this->envoyer($this->donnees(['fichier' => $this->png(Image::DIMENSION_MAX + 1, 10)]))
            ->assertUnprocessable()
            ->assertJsonPath('errors.fichier.0', 'L’image est trop grande (2000 pixels de côté au maximum).');
    }

    public function test_modifier_sans_fichier_garde_l_ancien_et_avec_fichier_le_remplace(): void
    {
        $id = $this->envoyer($this->donnees(['fichier' => $this->png()]))->json('data.id');
        $ancien = Image::findOrFail($id)->chemin;

        $this->envoyer($this->donnees(['description' => 'Triangle isocèle']), $id)
            ->assertOk()
            ->assertJsonPath('data.description', 'Triangle isocèle');
        $this->assertSame($ancien, Image::findOrFail($id)->chemin);

        $this->envoyer($this->donnees(['fichier' => $this->png(80, 60, 'nouveau.png')]), $id)
            ->assertOk()
            ->assertJsonPath('data.largeur', 80);

        $nouveau = Image::findOrFail($id)->chemin;
        $this->assertNotSame($ancien, $nouveau);
        Storage::disk(Image::DISQUE)->assertMissing($ancien);
        Storage::disk(Image::DISQUE)->assertExists($nouveau);
    }

    public function test_supprimer_une_image_supprime_le_fichier(): void
    {
        $id = $this->envoyer($this->donnees(['fichier' => $this->png()]))->json('data.id');
        $chemin = Image::findOrFail($id)->chemin;

        $this->deleteJson("/api/admin/images/{$id}")->assertNoContent();

        Storage::disk(Image::DISQUE)->assertMissing($chemin);
        $this->assertSame(0, Image::count());
    }

    public function test_une_lecon_avec_des_images_ne_peut_pas_etre_supprimee(): void
    {
        $this->envoyer($this->donnees(['fichier' => $this->png()]))->assertCreated();

        $this->deleteJson("/api/admin/lecons/{$this->lecon->id}")->assertStatus(409);
        $this->assertModelExists($this->lecon);
    }
}
