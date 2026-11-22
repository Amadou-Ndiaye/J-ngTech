<?php

namespace Tests\Feature\Admin;

use App\Models\Filiere;
use App\Models\Matiere;
use App\Models\Programme;
use App\Models\Serie;

class ProgrammeAdminTest extends AdminTestCase
{
    private Matiere $maths;

    protected function setUp(): void
    {
        parent::setUp();
        $this->maths = Matiere::factory()->create(['libelle' => 'Mathématiques']);
    }

    public function test_une_matiere_au_college(): void
    {
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('3e')->id,
        ])
            ->assertCreated()
            ->assertJsonPath('data.matiere.libelle', 'Mathématiques')
            ->assertJsonPath('data.niveau.cycle.code', 'moyen')
            ->assertJsonPath('data.serie', null);
    }

    public function test_au_college_ni_serie_ni_filiere_ni_semestre(): void
    {
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('3e')->id,
            'serie_id' => Serie::factory()->create()->id,
            'semestre' => 1,
        ])->assertJsonValidationErrors(['serie_id', 'semestre']);
    }

    public function test_au_lycee_la_serie_est_facultative(): void
    {
        $terminale = $this->niveau('terminale')->id;
        $serie = Serie::factory()->create();

        // Commune à toutes les séries.
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $terminale,
        ])->assertCreated();

        // Spécifique à une série.
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $terminale,
            'serie_id' => $serie->id,
        ])->assertCreated()->assertJsonPath('data.serie.code', $serie->code);
    }

    public function test_dans_le_superieur_le_semestre_est_obligatoire(): void
    {
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('l1')->id,
        ])->assertJsonValidationErrors(['semestre' => 'Le semestre est obligatoire dans le supérieur.']);
    }

    public function test_le_semestre_doit_etre_celui_du_niveau(): void
    {
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('l2')->id,
            'semestre' => 1,
        ])->assertJsonValidationErrors(['semestre' => 'En Licence 2, le semestre est S3 ou S4.']);
    }

    public function test_un_contenu_general_du_superieur_sans_filiere(): void
    {
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('l1')->id,
            'semestre' => 2,
        ])->assertCreated()->assertJsonPath('data.filiere', null);
    }

    public function test_un_ec_du_superieur_avec_ses_credits(): void
    {
        $filiere = Filiere::factory()->create();

        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('l1')->id,
            'filiere_id' => $filiere->id,
            'semestre' => 1,
            'credits' => 6,
        ])
            ->assertCreated()
            ->assertJsonPath('data.credits', 6)
            ->assertJsonPath('data.filiere.etablissement.nom', $filiere->etablissement->nom);
    }

    public function test_pas_de_serie_dans_le_superieur(): void
    {
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('l1')->id,
            'filiere_id' => Filiere::factory()->create()->id,
            'semestre' => 1,
            'serie_id' => Serie::factory()->create()->id,
        ])->assertJsonValidationErrors(['serie_id' => 'Les séries ne concernent que le lycée.']);
    }

    public function test_une_meme_ligne_ne_peut_pas_etre_ajoutee_deux_fois(): void
    {
        $donnees = ['matiere_id' => $this->maths->id, 'niveau_id' => $this->niveau('3e')->id];

        $this->postJson('/api/admin/programmes', $donnees)->assertCreated();
        $this->postJson('/api/admin/programmes', $donnees)->assertJsonValidationErrors([
            'matiere_id' => 'Cette matière figure déjà au programme pour ce cas.',
        ]);
    }

    public function test_une_ligne_peut_etre_modifiee_sans_se_detecter_comme_doublon(): void
    {
        $ligne = Programme::create(['matiere_id' => $this->maths->id, 'niveau_id' => $this->niveau('3e')->id]);

        $this->putJson("/api/admin/programmes/{$ligne->id}", [
            'matiere_id' => $this->maths->id,
            'niveau_id' => $this->niveau('3e')->id,
        ])->assertOk();
    }

    public function test_un_niveau_ou_une_matiere_au_programme_ne_peut_pas_etre_supprime(): void
    {
        Programme::create(['matiere_id' => $this->maths->id, 'niveau_id' => $this->niveau('3e')->id]);

        $this->deleteJson("/api/admin/niveaux/{$this->niveau('3e')->id}")->assertStatus(409);
        $this->deleteJson("/api/admin/matieres/{$this->maths->id}")->assertStatus(409);
    }

    public function test_la_liste_est_triee_par_cycle_puis_niveau(): void
    {
        Programme::create(['matiere_id' => $this->maths->id, 'niveau_id' => $this->niveau('terminale')->id]);
        Programme::create(['matiere_id' => $this->maths->id, 'niveau_id' => $this->niveau('6e')->id]);

        $this->getJson('/api/admin/programmes')
            ->assertJsonPath('data.0.niveau.code', '6e')
            ->assertJsonPath('data.1.niveau.code', 'terminale');
    }
}
