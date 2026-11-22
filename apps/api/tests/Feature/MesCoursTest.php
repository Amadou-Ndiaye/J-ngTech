<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\Lecture;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** « Mes cours » : leçon à reprendre, avancement par matière, repères vidéo et PDF. */
class MesCoursTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
    }

    public function test_un_nouvel_eleve_se_voit_proposer_sa_premiere_lecon(): void
    {
        $chapitre = $this->chapitre();
        $premiere = $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);

        $this->getJson('/api/catalogue')
            ->assertOk()
            ->assertJsonPath('data.prochaine_lecon.type', 'commencer')
            ->assertJsonPath('data.prochaine_lecon.lecon_id', $premiere->id)
            ->assertJsonPath('data.prochaine_lecon.matiere', 'Mathématiques')
            ->assertJsonPath('data.prochaine_lecon.chapitre', 'Équations');
    }

    public function test_sans_contenu_rien_n_est_propose(): void
    {
        $this->getJson('/api/catalogue')->assertOk()->assertJsonPath('data.prochaine_lecon', null);
    }

    public function test_reprendre_la_derniere_lecon_ouverte(): void
    {
        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $deuxieme = $this->lecon($chapitre, 2);

        $this->getJson("/api/lecons/{$deuxieme->id}")->assertOk();

        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.prochaine_lecon.type', 'reprendre')
            ->assertJsonPath('data.prochaine_lecon.lecon_id', $deuxieme->id);
    }

    public function test_apres_une_lecon_terminee_continuer_avec_la_suivante(): void
    {
        $chapitre = $this->chapitre();
        $premiere = $this->lecon($chapitre, 1);
        $deuxieme = $this->lecon($chapitre, 2);

        $this->getJson("/api/lecons/{$premiere->id}");
        $this->postJson("/api/lecons/{$premiere->id}/terminee")->assertNoContent();

        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.prochaine_lecon.type', 'continuer')
            ->assertJsonPath('data.prochaine_lecon.lecon_id', $deuxieme->id);
    }

    public function test_la_suite_premium_est_sautee_vers_le_chapitre_suivant(): void
    {
        $chapitre = $this->chapitre();
        $premiere = $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2, ['premium' => true]);

        Lecture::create(['user_id' => $this->eleve->id, 'lecon_id' => $premiere->id, 'terminee_at' => now()]);

        // Plus rien d'ouvert ensuite : rien n'est proposé.
        $this->getJson('/api/catalogue')->assertJsonPath('data.prochaine_lecon', null);

        // Un chapitre suivant avec une leçon ouverte : elle est proposée.
        $thales = $this->lecon($this->chapitre('Thalès', 2), 1);
        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.prochaine_lecon.type', 'continuer')
            ->assertJsonPath('data.prochaine_lecon.lecon_id', $thales->id)
            ->assertJsonPath('data.prochaine_lecon.chapitre', 'Thalès');
    }

    public function test_avancement_de_chaque_matiere(): void
    {
        $chapitre = $this->chapitre();
        $premiere = $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);
        $this->lecon($chapitre, 3, ['premium' => true]);
        $this->lecon($chapitre, 4, ['publie' => false]);

        Lecture::create(['user_id' => $this->eleve->id, 'lecon_id' => $premiere->id, 'terminee_at' => now()]);

        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.matieres.0.nombre_lecons', 3)
            ->assertJsonPath('data.matieres.0.lecons_terminees', 1)
            ->assertJsonPath('data.matieres.0.lecons_premium', 1);

        $this->rendrePremium($this->eleve);
        $this->getJson('/api/catalogue')->assertJsonPath('data.matieres.0.lecons_premium', 0);
    }

    public function test_chaque_cours_donne_ses_ressources_et_sa_suite(): void
    {
        $chapitre = $this->chapitre();
        $premiere = $this->lecon($chapitre, 1, ['video_url' => 'https://youtu.be/dQw4w9WgXcQ']);
        $deuxieme = $this->lecon($chapitre, 2, ['video_url' => 'https://youtu.be/dQw4w9WgXcQ']);
        Document::create([
            'lecon_id' => $premiere->id, 'titre' => 'Fiche', 'ordre' => 1,
            'chemin' => 'documents/a.pdf', 'taille' => 10,
        ]);
        Document::create([
            'lecon_id' => $deuxieme->id, 'titre' => 'Corrigé', 'ordre' => 1,
            'chemin' => 'documents/b.pdf', 'taille' => 10,
        ]);

        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.matieres.0.nombre_videos', 2)
            ->assertJsonPath('data.matieres.0.nombre_documents', 2)
            ->assertJsonPath('data.matieres.0.suite.type', 'commencer')
            ->assertJsonPath('data.matieres.0.suite.lecon_id', $premiere->id)
            ->assertJsonPath('data.matieres.0.derniere_consultation', null)
            ->assertJsonPath('data.matieres.0.nouveau', true);

        $this->getJson("/api/lecons/{$premiere->id}");

        $reponse = $this->getJson('/api/catalogue')
            ->assertJsonPath('data.matieres.0.suite.type', 'reprendre')
            ->assertJsonPath('data.matieres.0.suite.lecon_id', $premiere->id);
        $this->assertNotNull($reponse->json('data.matieres.0.derniere_consultation'));
    }

    public function test_un_cours_ancien_n_est_pas_nouveau(): void
    {
        $lecon = $this->lecon($this->chapitre());
        $lecon->forceFill(['created_at' => now()->subDays(45)])->save();

        $this->getJson('/api/catalogue')->assertJsonPath('data.matieres.0.nouveau', false);
    }

    public function test_la_matiere_signale_video_et_pdf_de_chaque_lecon(): void
    {
        $chapitre = $this->chapitre();
        $avecMedias = $this->lecon($chapitre, 1, ['video_url' => 'https://youtu.be/dQw4w9WgXcQ']);
        $this->lecon($chapitre, 2);
        Document::create([
            'lecon_id' => $avecMedias->id, 'titre' => 'Fiche', 'ordre' => 1,
            'chemin' => 'documents/fiche.pdf', 'taille' => 10,
        ]);

        $this->getJson("/api/matieres/{$this->maths3e->id}")
            ->assertOk()
            ->assertJsonPath('data.chapitres.0.lecons.0.video', true)
            ->assertJsonPath('data.chapitres.0.lecons.0.nombre_documents', 1)
            ->assertJsonPath('data.chapitres.0.lecons.1.video', false)
            ->assertJsonPath('data.chapitres.0.lecons.1.nombre_documents', 0);
    }
}
