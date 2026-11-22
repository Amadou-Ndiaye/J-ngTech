<?php

namespace Tests\Feature;

use App\Models\Filiere;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use App\Models\Serie;
use App\Models\User;
use Database\Seeders\StructureSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Le catalogue change selon le parcours (résultat attendu de l'étape 3). */
class CatalogueTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
        $this->seed(StructureSeeder::class);
        $this->actingAs(User::factory()->create());
    }

    private function niveau(string $code): int
    {
        return Niveau::where('code', $code)->value('id');
    }

    /** Ajoute une ligne de programme pour une matière (créée au besoin). */
    private function auProgramme(string $matiere, string $niveau, array $autres = []): void
    {
        Programme::create([
            'matiere_id' => Matiere::firstOrCreate(['libelle' => $matiere])->id,
            'niveau_id' => $this->niveau($niveau),
            ...$autres,
        ]);
    }

    /** @return list<string> */
    private function matieresDuCatalogue(): array
    {
        return $this->getJson('/api/catalogue')->assertOk()->json('data.matieres.*.libelle');
    }

    public function test_sans_parcours_pas_de_catalogue(): void
    {
        $this->getJson('/api/catalogue')
            ->assertStatus(409)
            ->assertJsonPath('message', 'Définissez d\'abord votre parcours.');
    }

    public function test_le_catalogue_change_avec_le_niveau(): void
    {
        $this->auProgramme('Histoire', '3e');
        $this->auProgramme('Physique', '4e');

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e')]);
        $this->assertSame(['Histoire'], $this->matieresDuCatalogue());

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('4e')]);
        $this->assertSame(['Physique'], $this->matieresDuCatalogue());
    }

    public function test_au_lycee_matieres_communes_et_matieres_de_sa_serie(): void
    {
        $a = Serie::factory()->create();
        $b = Serie::factory()->create();
        $this->auProgramme('Français', 'terminale');
        $this->auProgramme('Biologie', 'terminale', ['serie_id' => $a->id]);
        $this->auProgramme('Littérature', 'terminale', ['serie_id' => $b->id]);

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('terminale'), 'serie_id' => $a->id]);

        $this->assertSame(['Biologie', 'Français'], $this->matieresDuCatalogue());
        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.matieres.0.serie', $a->code)
            ->assertJsonPath('data.matieres.1.serie', null);
    }

    public function test_dans_le_superieur_sa_filiere_son_semestre_et_les_contenus_generaux(): void
    {
        $info = Filiere::factory()->create();
        $autre = Filiere::factory()->create();
        $this->auProgramme('Algèbre', 'l1', ['semestre' => 1, 'credits' => 6]);
        $this->auProgramme('Programmation', 'l1', ['semestre' => 1, 'filiere_id' => $info->id]);
        $this->auProgramme('Droit', 'l1', ['semestre' => 1, 'filiere_id' => $autre->id]);
        $this->auProgramme('Analyse', 'l1', ['semestre' => 2]);

        $this->putJson('/api/moi/parcours', [
            'niveau_id' => $this->niveau('l1'),
            'filiere_id' => $info->id,
            'semestre' => 1,
        ]);

        $this->assertSame(['Algèbre', 'Programmation'], $this->matieresDuCatalogue());
        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.matieres.0.credits', 6)
            ->assertJsonPath('data.matieres.0.specifique_filiere', false)
            ->assertJsonPath('data.matieres.1.specifique_filiere', true);
    }

    public function test_un_etudiant_sans_filiere_voit_les_contenus_generaux(): void
    {
        $this->auProgramme('Algèbre', 'l1', ['semestre' => 1]);
        $this->auProgramme('Programmation', 'l1', ['semestre' => 1, 'filiere_id' => Filiere::factory()->create()->id]);

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('l1'), 'semestre' => 1]);

        $this->assertSame(['Algèbre'], $this->matieresDuCatalogue());
    }
}
