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

    public function test_l_annee_scolaire_courante_par_defaut(): void
    {
        $this->travelTo('2026-11-23');

        $this->getJson('/api/referentiel')
            ->assertJsonPath('data.annee_courante', '2026-2027')
            ->assertJsonPath('data.annees_scolaires', ['2025-2026', '2026-2027', '2027-2028']);

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e')])
            ->assertJsonPath('data.annee_scolaire', '2026-2027');
    }

    public function test_avant_septembre_c_est_encore_l_annee_precedente(): void
    {
        $this->travelTo('2027-07-15');

        $this->getJson('/api/referentiel')->assertJsonPath('data.annee_courante', '2026-2027');
    }

    public function test_une_annee_hors_des_choix_est_refusee(): void
    {
        $this->travelTo('2026-11-23');

        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e'), 'annee_scolaire' => '2019-2020'])
            ->assertJsonValidationErrors(['annee_scolaire' => 'Choisissez l’une des années proposées.']);
    }

    public function test_passer_en_classe_superieure_archive_l_ancien_parcours(): void
    {
        $this->travelTo('2026-11-23');
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e'), 'annee_scolaire' => '2025-2026']);

        // Réenregistrer le même parcours n'archive rien.
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e'), 'annee_scolaire' => '2025-2026']);
        $this->getJson('/api/moi/parcours/historique')->assertJsonCount(0, 'data');

        $serie = Serie::factory()->create(['code' => 'S1']);
        $this->putJson('/api/moi/parcours', [
            'niveau_id' => $this->niveau('seconde'),
            'serie_id' => $serie->id,
            'annee_scolaire' => '2026-2027',
        ])->assertOk();

        $this->getJson('/api/moi/parcours/historique')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.resume', '3e · 2025-2026')
            ->assertJsonPath('data.0.annee_scolaire', '2025-2026')
            ->assertJsonPath('data.0.au', '2026-11-23');

        $this->putJson('/api/moi/parcours', [
            'niveau_id' => $this->niveau('premiere'),
            'serie_id' => $serie->id,
            'annee_scolaire' => '2027-2028',
        ]);

        $this->getJson('/api/moi/parcours/historique')
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.resume', 'Seconde · Série S1 · 2026-2027');
    }

    public function test_retirer_une_ligne_de_son_historique_seulement(): void
    {
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e')]);
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('4e')]);
        $id = $this->getJson('/api/moi/parcours/historique')->json('data.0.id');

        $autre = User::factory()->create();
        $this->actingAs($autre);
        $this->deleteJson("/api/moi/parcours/historique/{$id}")->assertNotFound();

        $this->actingAs($this->apprenant);
        $this->deleteJson("/api/moi/parcours/historique/{$id}")->assertNoContent();
        $this->getJson('/api/moi/parcours/historique')->assertJsonCount(0, 'data');
    }

    public function test_supprimer_son_compte_efface_son_historique(): void
    {
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('3e')]);
        $this->putJson('/api/moi/parcours', ['niveau_id' => $this->niveau('4e')]);

        $this->deleteJson('/api/moi', ['password' => 'motdepasse1'])->assertNoContent();

        $this->assertDatabaseCount('parcours_historique', 0);
    }
}
