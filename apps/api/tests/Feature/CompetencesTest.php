<?php

namespace Tests\Feature;

use App\Models\Chapitre;
use App\Models\Competence;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Compétences (par matière du programme) et objectifs d'apprentissage (par chapitre). */
class CompetencesTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
    }

    private function contenu(): Chapitre
    {
        Competence::create(['programme_id' => $this->maths3e->id, 'code' => 'C2', 'libelle' => 'Raisonner', 'ordre' => 2]);
        Competence::create(['programme_id' => $this->maths3e->id, 'code' => 'C1', 'libelle' => 'Calculer', 'ordre' => 1]);
        $chapitre = $this->chapitre();
        $chapitre->update(['objectifs' => "- Résoudre une équation du premier degré\n\n• Vérifier une solution  \n"]);
        $this->lecon($chapitre);

        return $chapitre;
    }

    public function test_les_objectifs_se_lisent_ligne_par_ligne(): void
    {
        $chapitre = new Chapitre(['objectifs' => "* Un\r\n\r\n  - Deux\n•Trois"]);
        $this->assertSame(['Un', 'Deux', 'Trois'], $chapitre->listeObjectifs());
        $this->assertSame([], (new Chapitre)->listeObjectifs());
    }

    public function test_la_page_matiere_donne_competences_et_objectifs(): void
    {
        $this->contenu();

        $this->getJson("/api/matieres/{$this->maths3e->id}")
            ->assertOk()
            ->assertJsonPath('data.competences', [
                ['code' => 'C1', 'libelle' => 'Calculer'],
                ['code' => 'C2', 'libelle' => 'Raisonner'],
            ])
            ->assertJsonPath('data.chapitres.0.objectifs', [
                'Résoudre une équation du premier degré',
                'Vérifier une solution',
            ]);
    }

    public function test_la_fiche_publique_du_cours_les_montre_aussi(): void
    {
        $this->contenu();
        auth()->guard('web')->logout();

        $this->getJson("/api/cours/{$this->maths3e->id}")
            ->assertOk()
            ->assertJsonPath('data.competences.0.libelle', 'Calculer')
            ->assertJsonPath('data.plan.0.objectifs.1', 'Vérifier une solution');
    }

    public function test_l_administrateur_gere_les_competences_et_les_objectifs(): void
    {
        $this->actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->postJson('/api/admin/competences', ['programme_id' => $this->maths3e->id, 'ordre' => 1])
            ->assertJsonValidationErrors('libelle');

        $this->postJson('/api/admin/competences', [
            'programme_id' => $this->maths3e->id,
            'code' => 'C1',
            'libelle' => 'Calculer',
            'source' => 'Programme officiel de 3e',
            'ordre' => 1,
        ])->assertCreated()->assertJsonPath('data.programme', $this->maths3e->libelleComplet());

        $chapitre = $this->chapitre();
        $this->putJson("/api/admin/chapitres/{$chapitre->id}", [
            'programme_id' => $this->maths3e->id,
            'titre' => $chapitre->titre,
            'ordre' => 1,
            'objectifs' => "Résoudre\nVérifier",
        ])->assertOk()->assertJsonPath('data.objectifs', "Résoudre\nVérifier");
    }
}
