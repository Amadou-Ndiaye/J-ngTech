<?php

namespace Tests\Feature;

use App\Models\Filiere;
use App\Models\Niveau;
use App\Models\Parcours;
use App\Models\Serie;
use App\Models\User;
use Database\Seeders\StructureSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ParcoursTest extends TestCase
{
    use RefreshDatabase;

    private User $apprenant;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
        $this->seed(StructureSeeder::class);
        $this->apprenant = User::factory()->create();
        $this->actingAs($this->apprenant);
    }

    private function niveau(string $code): int
    {
        return Niveau::where('code', $code)->value('id');
    }

    public function test_un_visiteur_ne_peut_pas_definir_de_parcours(): void
    {
        auth()->guard('web')->logout();

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e')])->assertUnauthorized();
        $this->getJson('/api/referentiel')->assertUnauthorized();
    }

    public function test_le_referentiel_donne_les_choix_possibles(): void
    {
        Serie::factory()->create();
        Filiere::factory()->create();

        $this->getJson('/api/referentiel')
            ->assertOk()
            ->assertJsonCount(3, 'data.cycles')
            ->assertJsonPath('data.cycles.2.niveaux.0.semestres', [1, 2])
            ->assertJsonCount(1, 'data.series')
            ->assertJsonCount(1, 'data.etablissements')
            ->assertJsonCount(1, 'data.filieres');
    }

    public function test_pas_de_parcours_au_depart(): void
    {
        $this->getJson('/api/moi/parcours')->assertOk()->assertJsonPath('data', null);
        $this->getJson('/api/moi')->assertJsonPath('data.a_un_parcours', false);
    }

    public function test_un_collegien_choisit_son_niveau(): void
    {
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e')])
            ->assertOk()
            ->assertJsonPath('data.niveau.libelle', '3e')
            ->assertJsonPath('data.niveau.cycle.code', 'moyen');

        $this->getJson('/api/moi')->assertJsonPath('data.a_un_parcours', true);
    }

    public function test_au_college_ni_serie_ni_semestre(): void
    {
        $this->putJson('/api/moi/parcours', [
            'niveau_id' => $this->niveau('3e'),
            'serie_id' => Serie::factory()->create()->id,
            'semestre' => 1,
        ])->assertJsonValidationErrors(['serie_id', 'semestre']);
    }

    public function test_un_lyceen_doit_choisir_sa_serie(): void
    {
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('terminale')])
            ->assertJsonValidationErrors(['serie_id' => 'Choisissez votre série.']);

        $serie = Serie::factory()->create();
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('terminale'), 'serie_id' => $serie->id])
            ->assertOk()
            ->assertJsonPath('data.serie.code', $serie->code);
    }

    public function test_un_etudiant_choisit_sa_filiere_et_un_semestre_de_son_niveau(): void
    {
        $filiere = Filiere::factory()->create();

        $this->putJson('/api/moi/parcours', [
            'niveau_id' => $this->niveau('l2'),
            'filiere_id' => $filiere->id,
            'semestre' => 1,
        ])->assertJsonValidationErrors(['semestre' => 'Choisissez l\'un des semestres de votre niveau.']);

        $this->putJson('/api/moi/parcours', [
            'niveau_id' => $this->niveau('l2'),
            'filiere_id' => $filiere->id,
            'semestre' => 4,
        ])
            ->assertOk()
            ->assertJsonPath('data.semestre', 4)
            ->assertJsonPath('data.filiere.etablissement.nom', $filiere->etablissement->nom);
    }

    public function test_un_etudiant_hors_liste_peut_ne_pas_choisir_de_filiere(): void
    {
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('l1'), 'semestre' => 1])
            ->assertOk()
            ->assertJsonPath('data.filiere', null);
    }

    public function test_modifier_son_parcours_remplace_l_ancien(): void
    {
        $serie = Serie::factory()->create();
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('seconde'), 'serie_id' => $serie->id]);

        // Passage dans le supérieur : la série de l'ancien parcours disparaît.
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('l1'), 'semestre' => 1])
            ->assertOk()
            ->assertJsonPath('data.serie', null);

        $this->assertDatabaseCount('parcours', 1);
    }

    public function test_supprimer_son_compte_supprime_son_parcours(): void
    {
        Parcours::forceCreate(['user_id' => $this->apprenant->id, 'niveau_id' => $this->niveau('3e')]);

        $this->apprenant->delete();

        $this->assertDatabaseCount('parcours', 0);
    }
}
