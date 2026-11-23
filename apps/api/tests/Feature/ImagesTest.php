<?php

namespace Tests\Feature;

use App\Models\Image;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Schémas et images d'une leçon, côté apprenant : mêmes règles d'accès que la leçon. */
class ImagesTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(Image::DISQUE);
        $this->preparerEleve();
    }

    private function image(Lecon $lecon, ?string $legende = 'Figure 1'): Image
    {
        $chemin = Image::DOSSIER.'/schema.png';
        Storage::disk(Image::DISQUE)->put($chemin, "\x89PNG contenu");

        return Image::create([
            'lecon_id' => $lecon->id,
            'description' => 'Triangle ABC rectangle en A',
            'legende' => $legende,
            'chemin' => $chemin,
            'type' => 'image/png',
            'largeur' => 400,
            'hauteur' => 300,
            'taille' => 12,
        ]);
    }

    public function test_la_lecon_donne_ses_images(): void
    {
        $lecon = $this->lecon($this->chapitre());
        $image = $this->image($lecon);

        $this->getJson("/api/lecons/{$lecon->id}")
            ->assertOk()
            ->assertJsonPath('data.images.0', [
                'id' => $image->id,
                'description' => 'Triangle ABC rectangle en A',
                'legende' => 'Figure 1',
                'largeur' => 400,
                'hauteur' => 300,
            ]);
    }

    public function test_une_lecon_sans_image(): void
    {
        $lecon = $this->lecon($this->chapitre());

        $this->getJson("/api/lecons/{$lecon->id}")->assertOk()->assertJsonPath('data.images', []);
    }

    public function test_l_apprenant_recoit_l_image(): void
    {
        $image = $this->image($this->lecon($this->chapitre()));

        $reponse = $this->get("/api/images/{$image->id}")->assertOk();

        $this->assertSame('image/png', $reponse->headers->get('Content-Type'));
        $this->assertStringContainsString('private', $reponse->headers->get('Cache-Control'));
        $this->assertSame('nosniff', $reponse->headers->get('X-Content-Type-Options'));
    }

    public function test_l_image_d_une_lecon_premium_est_refusee_en_gratuit(): void
    {
        $image = $this->image($this->lecon($this->chapitre(), 1, ['premium' => true]));

        $this->getJson("/api/images/{$image->id}")->assertForbidden()->assertJsonPath('premium', true);

        $this->rendrePremium($this->eleve);
        $this->get("/api/images/{$image->id}")->assertOk();
    }

    public function test_l_image_d_une_lecon_hors_parcours_ou_non_publiee_est_refusee(): void
    {
        $autre = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Physique'])->id,
            'niveau_id' => Niveau::where('code', '4e')->value('id'),
        ]);
        $horsParcours = $this->image($this->lecon($this->chapitre('Forces', 1, $autre)));
        $nonPubliee = $this->image($this->lecon($this->chapitre(), 1, ['publie' => false]));

        $this->getJson("/api/images/{$horsParcours->id}")->assertForbidden();
        $this->getJson("/api/images/{$nonPubliee->id}")->assertNotFound();
    }

    public function test_un_visiteur_non_connecte_n_a_pas_l_image(): void
    {
        $image = $this->image($this->lecon($this->chapitre()));
        Auth::forgetGuards();
        $this->app['auth']->guard('web')->logout();

        $this->get("/api/images/{$image->id}")->assertUnauthorized();
    }
}
