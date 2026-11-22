<?php

namespace Tests\Feature\Admin;

use App\Models\Chapitre;
use App\Models\Document;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Programme;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/** Administration : lien vidéo d'une leçon et documents PDF. */
class MediasAdminTest extends AdminTestCase
{
    private Lecon $lecon;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(Document::DISQUE);

        $programme = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Mathématiques'])->id,
            'niveau_id' => $this->niveau('3e')->id,
        ]);
        $chapitre = Chapitre::create(['programme_id' => $programme->id, 'titre' => 'Équations', 'ordre' => 1]);
        $this->lecon = Lecon::create([
            'chapitre_id' => $chapitre->id,
            'titre' => 'Leçon 1',
            'ordre' => 1,
            'contenu' => 'Texte',
            'statut' => 'demonstration',
            'publie' => true,
        ]);
    }

    private function donneesLecon(?string $video): array
    {
        return [
            'chapitre_id' => $this->lecon->chapitre_id,
            'titre' => 'Leçon 1',
            'ordre' => 1,
            'contenu' => 'Texte',
            'video_url' => $video,
            'statut' => 'demonstration',
            'source' => null,
            'premium' => false,
            'publie' => true,
        ];
    }

    private function pdf(string $nom = 'fiche.pdf'): UploadedFile
    {
        return UploadedFile::fake()->create($nom, 200, 'application/pdf');
    }

    public function test_ajouter_un_lien_youtube_a_une_lecon(): void
    {
        $this->putJson("/api/admin/lecons/{$this->lecon->id}", $this->donneesLecon('https://www.youtube.com/watch?v=dQw4w9WgXcQ'))
            ->assertOk()
            ->assertJsonPath('data.video_url', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    }

    public function test_un_lien_qui_n_est_pas_youtube_est_refuse(): void
    {
        $this->putJson("/api/admin/lecons/{$this->lecon->id}", $this->donneesLecon('https://example.com/video.mp4'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('video_url');
    }

    public function test_envoyer_un_pdf(): void
    {
        $reponse = $this->post('/api/admin/documents', [
            'lecon_id' => $this->lecon->id,
            'titre' => 'Sujet du BFEM',
            'ordre' => 1,
            'fichier' => $this->pdf(),
        ], ['Accept' => 'application/json'])->assertCreated()
            ->assertJsonPath('data.titre', 'Sujet du BFEM')
            ->assertJsonPath('data.lecon', 'Équations · Leçon 1');

        $document = Document::findOrFail($reponse->json('data.id'));
        Storage::disk(Document::DISQUE)->assertExists($document->chemin);
        $this->assertSame(200 * 1024, $document->taille);
    }

    public function test_le_fichier_est_obligatoire_et_doit_etre_un_pdf(): void
    {
        $donnees = ['lecon_id' => $this->lecon->id, 'titre' => 'Fiche', 'ordre' => 1];

        $this->postJson('/api/admin/documents', $donnees)
            ->assertUnprocessable()
            ->assertJsonPath('errors.fichier.0', 'Choisissez le fichier PDF à envoyer.');

        $this->post('/api/admin/documents', [...$donnees, 'fichier' => UploadedFile::fake()->create('photo.jpg', 10, 'image/jpeg')], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.fichier.0', 'Le fichier doit être un PDF.');

        $this->post('/api/admin/documents', [...$donnees, 'fichier' => UploadedFile::fake()->create('gros.pdf', Document::TAILLE_MAX_KO + 1, 'application/pdf')], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('fichier');
    }

    public function test_modifier_sans_fichier_garde_l_ancien_et_avec_fichier_le_remplace(): void
    {
        $id = $this->post('/api/admin/documents', [
            'lecon_id' => $this->lecon->id, 'titre' => 'Fiche', 'ordre' => 1, 'fichier' => $this->pdf(),
        ], ['Accept' => 'application/json'])->json('data.id');
        $ancien = Document::findOrFail($id)->chemin;

        // Formulaire multipart : POST + _method=PUT.
        $this->post("/api/admin/documents/{$id}", [
            '_method' => 'PUT', 'lecon_id' => $this->lecon->id, 'titre' => 'Fiche corrigée', 'ordre' => 2,
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('data.titre', 'Fiche corrigée');
        $this->assertSame($ancien, Document::findOrFail($id)->chemin);

        $this->post("/api/admin/documents/{$id}", [
            '_method' => 'PUT', 'lecon_id' => $this->lecon->id, 'titre' => 'Fiche corrigée', 'ordre' => 2,
            'fichier' => $this->pdf('nouvelle.pdf'),
        ], ['Accept' => 'application/json'])->assertOk();

        $nouveau = Document::findOrFail($id)->chemin;
        $this->assertNotSame($ancien, $nouveau);
        Storage::disk(Document::DISQUE)->assertMissing($ancien);
        Storage::disk(Document::DISQUE)->assertExists($nouveau);
    }

    public function test_supprimer_un_document_supprime_le_fichier(): void
    {
        $id = $this->post('/api/admin/documents', [
            'lecon_id' => $this->lecon->id, 'titre' => 'Fiche', 'ordre' => 1, 'fichier' => $this->pdf(),
        ], ['Accept' => 'application/json'])->json('data.id');
        $chemin = Document::findOrFail($id)->chemin;

        $this->deleteJson("/api/admin/documents/{$id}")->assertNoContent();

        $this->assertNull(Document::find($id));
        Storage::disk(Document::DISQUE)->assertMissing($chemin);
    }

    public function test_une_lecon_qui_a_des_pdf_ne_peut_pas_etre_supprimee(): void
    {
        $this->post('/api/admin/documents', [
            'lecon_id' => $this->lecon->id, 'titre' => 'Fiche', 'ordre' => 1, 'fichier' => $this->pdf(),
        ], ['Accept' => 'application/json'])->assertCreated();

        $this->deleteJson("/api/admin/lecons/{$this->lecon->id}")->assertStatus(409);
    }
}
