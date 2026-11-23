<?php

namespace Tests\Feature;

use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use App\Models\Sujet;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Sujets d'entraînement aux examens : réservés au Premium (cahier des charges, 7.B). */
class SujetsTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(Sujet::DISQUE);
        $this->preparerEleve();
    }

    private function sujet(array $autres = []): Sujet
    {
        return Sujet::create([
            'programme_id' => $this->maths3e->id,
            'titre' => 'Sujet type n° 1',
            'ordre' => 1,
            'duree_minutes' => 120,
            'enonce' => 'Résoudre $2x + 3 = 7$.',
            'corrige' => '$x = 2$.',
            'statut' => 'demonstration',
            'publie' => true,
            ...$autres,
        ]);
    }

    private function avecPdf(Sujet $sujet, string $piece): void
    {
        $chemin = Sujet::DOSSIER."/{$piece}.pdf";
        Storage::disk(Sujet::DISQUE)->put($chemin, '%PDF-1.4 contenu');
        $sujet->update([$piece.'_pdf' => $chemin, $piece.'_pdf_taille' => 16]);
    }

    public function test_la_matiere_liste_les_sujets_fermes_en_gratuit(): void
    {
        $this->sujet();
        $this->sujet(['titre' => 'Brouillon', 'publie' => false]);

        $this->getJson("/api/matieres/{$this->maths3e->id}")
            ->assertOk()
            ->assertJsonPath('data.examen', 'BFEM')
            ->assertJsonCount(1, 'data.sujets')
            ->assertJsonPath('data.sujets.0.titre', 'Sujet type n° 1')
            ->assertJsonPath('data.sujets.0.duree_minutes', 120)
            ->assertJsonPath('data.sujets.0.ouvert', false);
    }

    public function test_un_compte_gratuit_ne_peut_pas_ouvrir_un_sujet_ni_son_pdf(): void
    {
        $sujet = $this->sujet();
        $this->avecPdf($sujet, 'enonce');

        $this->getJson("/api/sujets/{$sujet->id}")
            ->assertForbidden()
            ->assertJsonPath('premium', true)
            ->assertJsonMissingPath('data');
        $this->get("/api/sujets/{$sujet->id}/pdf/enonce")->assertForbidden();
        // PDF ouvert directement dans un onglet : renvoi vers la page Premium.
        $this->withHeader('Sec-Fetch-Dest', 'document')
            ->get("/api/sujets/{$sujet->id}/pdf/enonce")
            ->assertRedirect('/premium');
    }

    public function test_un_compte_premium_lit_l_enonce_le_corrige_et_les_pdf(): void
    {
        $sujet = $this->sujet();
        $this->avecPdf($sujet, 'corrige');
        $this->rendrePremium($this->eleve);

        $this->getJson("/api/sujets/{$sujet->id}")
            ->assertOk()
            ->assertJsonPath('data.examen', 'BFEM')
            ->assertJsonPath('data.enonce', 'Résoudre $2x + 3 = 7$.')
            ->assertJsonPath('data.corrige', '$x = 2$.')
            ->assertJsonPath('data.enonce_pdf', null)
            ->assertJsonPath('data.corrige_pdf.taille', 16)
            ->assertJsonPath('data.matiere.programme_id', $this->maths3e->id);

        $this->get("/api/sujets/{$sujet->id}/pdf/corrige")
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf');
        $this->get("/api/sujets/{$sujet->id}/pdf/enonce")->assertNotFound();
        $this->get("/api/sujets/{$sujet->id}/pdf/autre")->assertNotFound();
    }

    public function test_un_sujet_hors_parcours_ou_non_publie_est_refuse(): void
    {
        $this->rendrePremium($this->eleve);
        $brouillon = $this->sujet(['publie' => false]);
        $autre = $this->sujet(['programme_id' => Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Physique'])->id,
            'niveau_id' => Niveau::where('code', '4e')->value('id'),
        ])->id]);

        $this->getJson("/api/sujets/{$brouillon->id}")->assertNotFound();
        $this->getJson("/api/sujets/{$autre->id}")->assertForbidden();
    }

    public function test_l_examen_depend_du_cycle(): void
    {
        $this->assertSame('BFEM', Sujet::examen('moyen'));
        $this->assertSame('baccalauréat', Sujet::examen('secondaire'));
        $this->assertSame('examens semestriels', Sujet::examen('superieur'));
    }

    public function test_l_administrateur_ajoute_un_sujet_avec_ses_pdf(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $reponse = $this->post('/api/admin/sujets', [
            'programme_id' => $this->maths3e->id,
            'titre' => 'Sujet scanné',
            'ordre' => 1,
            'fichier_enonce' => UploadedFile::fake()->create('enonce.pdf', 200, 'application/pdf'),
            'fichier_corrige' => UploadedFile::fake()->create('corrige.pdf', 100, 'application/pdf'),
            'statut' => 'demonstration',
            'publie' => '1',
        ], ['Accept' => 'application/json'])->assertCreated();

        $sujet = Sujet::findOrFail($reponse->json('data.id'));
        Storage::disk(Sujet::DISQUE)->assertExists([$sujet->enonce_pdf, $sujet->corrige_pdf]);

        $this->deleteJson("/api/admin/sujets/{$sujet->id}")->assertNoContent();
        Storage::disk(Sujet::DISQUE)->assertMissing([$sujet->enonce_pdf, $sujet->corrige_pdf]);
    }

    public function test_l_enonce_est_obligatoire_en_texte_ou_en_pdf_et_la_source_pour_valider(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $base = ['programme_id' => $this->maths3e->id, 'titre' => 'X', 'ordre' => 1, 'statut' => 'demonstration', 'publie' => true];

        $this->postJson('/api/admin/sujets', $base)
            ->assertJsonValidationErrors(['enonce' => 'Saisissez l’énoncé ou envoyez-le en PDF.']);

        $this->postJson('/api/admin/sujets', [...$base, 'enonce' => 'Texte', 'statut' => 'valide'])
            ->assertJsonValidationErrors('source');

        $this->postJson('/api/admin/sujets', [...$base, 'enonce' => 'Texte'])->assertCreated();
    }

    public function test_une_matiere_avec_des_sujets_ne_peut_pas_etre_retiree_du_programme(): void
    {
        $this->sujet();
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->deleteJson("/api/admin/programmes/{$this->maths3e->id}")
            ->assertJsonValidationErrors('programme');
        $this->assertModelExists($this->maths3e);
    }
}
