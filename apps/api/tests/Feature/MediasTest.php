<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Vidéo YouTube et documents PDF d'une leçon, côté apprenant. */
class MediasTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(Document::DISQUE);
        $this->preparerEleve();
    }

    private function document(Lecon $lecon, string $titre = 'Fiche de révision'): Document
    {
        $chemin = Document::DOSSIER.'/fiche.pdf';
        Storage::disk(Document::DISQUE)->put($chemin, '%PDF-1.4 contenu');

        return Document::create([
            'lecon_id' => $lecon->id,
            'titre' => $titre,
            'ordre' => 1,
            'chemin' => $chemin,
            'taille' => 16,
        ]);
    }

    public function test_la_lecon_donne_sa_video_et_ses_documents(): void
    {
        $lecon = $this->lecon($this->chapitre(), 1, ['video_url' => 'https://youtu.be/dQw4w9WgXcQ?t=10']);
        $document = $this->document($lecon);

        $this->getJson("/api/lecons/{$lecon->id}")
            ->assertOk()
            ->assertJsonPath('data.video_youtube_id', 'dQw4w9WgXcQ')
            ->assertJsonPath('data.documents.0.id', $document->id)
            ->assertJsonPath('data.documents.0.titre', 'Fiche de révision')
            ->assertJsonPath('data.documents.0.taille', 16);
    }

    public function test_une_lecon_sans_video_ni_document(): void
    {
        $lecon = $this->lecon($this->chapitre());

        $this->getJson("/api/lecons/{$lecon->id}")
            ->assertOk()
            ->assertJsonPath('data.video_youtube_id', null)
            ->assertJsonPath('data.documents', []);
    }

    public function test_l_apprenant_ouvre_et_telecharge_le_pdf(): void
    {
        $document = $this->document($this->lecon($this->chapitre()));

        $ouvert = $this->get("/api/documents/{$document->id}")->assertOk();
        $this->assertSame('application/pdf', $ouvert->headers->get('Content-Type'));
        $this->assertStringStartsWith('inline', $ouvert->headers->get('Content-Disposition'));

        $telecharge = $this->get("/api/documents/{$document->id}?telecharger=1")->assertOk();
        $this->assertStringStartsWith('attachment', $telecharge->headers->get('Content-Disposition'));
        $this->assertStringContainsString('fiche-de-revision.pdf', $telecharge->headers->get('Content-Disposition'));
    }

    public function test_le_pdf_d_une_lecon_premium_est_refuse_en_gratuit(): void
    {
        $document = $this->document($this->lecon($this->chapitre(), 1, ['premium' => true]));

        $this->getJson("/api/documents/{$document->id}")
            ->assertForbidden()
            ->assertJsonPath('premium', true);

        // Lien ouvert directement dans un onglet : renvoi vers la page Premium.
        $this->withHeader('Sec-Fetch-Dest', 'document')
            ->get("/api/documents/{$document->id}")
            ->assertRedirect('/premium');

        $this->rendrePremium($this->eleve);
        $this->get("/api/documents/{$document->id}")->assertOk();
    }

    public function test_le_pdf_d_une_lecon_hors_parcours_ou_non_publiee_est_refuse(): void
    {
        $autre = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Physique'])->id,
            'niveau_id' => Niveau::where('code', '4e')->value('id'),
        ]);
        $horsParcours = $this->document($this->lecon($this->chapitre('Forces', 1, $autre)));
        $nonPublie = $this->document($this->lecon($this->chapitre(), 1, ['publie' => false]));

        $this->getJson("/api/documents/{$horsParcours->id}")->assertForbidden();
        $this->getJson("/api/documents/{$nonPublie->id}")->assertNotFound();
    }

    public function test_un_visiteur_non_connecte_n_a_pas_le_pdf(): void
    {
        $document = $this->document($this->lecon($this->chapitre()));
        Auth::forgetGuards();
        $this->app['auth']->guard('web')->logout();

        $this->getJson("/api/documents/{$document->id}")->assertUnauthorized();
        // Requête du navigateur qui n'est pas une page (ex. une image) : toujours 401.
        $this->get("/api/documents/{$document->id}")->assertUnauthorized();
        // Lien ouvert dans un onglet (session expirée, lien partagé) : page de connexion du site.
        $this->withHeader('Sec-Fetch-Dest', 'document')
            ->get("/api/documents/{$document->id}")
            ->assertRedirect('/connexion');
    }

    public function test_lecture_des_liens_youtube(): void
    {
        $this->assertSame('dQw4w9WgXcQ', Lecon::idYoutube('https://www.youtube.com/watch?v=dQw4w9WgXcQ'));
        $this->assertSame('dQw4w9WgXcQ', Lecon::idYoutube('https://www.youtube.com/watch?list=abc&v=dQw4w9WgXcQ'));
        $this->assertSame('dQw4w9WgXcQ', Lecon::idYoutube('https://m.youtube.com/shorts/dQw4w9WgXcQ'));
        $this->assertSame('dQw4w9WgXcQ', Lecon::idYoutube('https://www.youtube.com/embed/dQw4w9WgXcQ'));
        $this->assertNull(Lecon::idYoutube('https://vimeo.com/123456'));
        $this->assertNull(Lecon::idYoutube('https://evil.example/youtu.be/dQw4w9WgXcQ'));
        $this->assertNull(Lecon::idYoutube(null));
    }
}
