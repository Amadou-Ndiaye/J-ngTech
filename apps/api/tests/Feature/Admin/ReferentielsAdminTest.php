<?php

namespace Tests\Feature\Admin;

use App\Models\Cycle;
use App\Models\Etablissement;
use App\Models\Filiere;
use App\Models\Matiere;
use App\Models\Serie;

/** Matières, séries, établissements, filières et niveaux. */
class ReferentielsAdminTest extends AdminTestCase
{
    public function test_cycle_complet_d_une_matiere(): void
    {
        $id = $this->postJson('/api/admin/matieres', ['libelle' => 'Mathématiques'])
            ->assertCreated()
            ->json('data.id');

        $this->getJson('/api/admin/matieres')->assertJsonPath('data.0.libelle', 'Mathématiques');

        $this->putJson("/api/admin/matieres/{$id}", ['libelle' => 'Maths'])
            ->assertOk()
            ->assertJsonPath('data.libelle', 'Maths');

        $this->deleteJson("/api/admin/matieres/{$id}")->assertNoContent();
        $this->assertDatabaseCount('matieres', 0);
    }

    public function test_deux_matieres_ne_peuvent_pas_avoir_le_meme_intitule(): void
    {
        Matiere::factory()->create(['libelle' => 'SVT']);

        $this->postJson('/api/admin/matieres', ['libelle' => 'SVT'])
            ->assertJsonValidationErrors(['libelle' => 'Cette valeur de intitulé est déjà utilisée.']);
    }

    public function test_une_matiere_peut_garder_son_intitule_lors_d_une_modification(): void
    {
        $matiere = Matiere::factory()->create(['libelle' => 'SVT']);

        $this->putJson("/api/admin/matieres/{$matiere->id}", ['libelle' => 'SVT'])->assertOk();
    }

    public function test_les_messages_de_validation_sont_en_francais(): void
    {
        $this->postJson('/api/admin/matieres', [])
            ->assertJsonValidationErrors(['libelle' => 'Le champ intitulé est obligatoire.']);
    }

    public function test_creation_d_une_serie(): void
    {
        $this->postJson('/api/admin/series', ['code' => 'X1', 'libelle' => 'Série X1'])
            ->assertCreated()
            ->assertJsonPath('data.code', 'X1');

        $this->postJson('/api/admin/series', ['code' => 'X1', 'libelle' => 'Doublon'])
            ->assertJsonValidationErrors('code');
    }

    public function test_un_etablissement_est_public_ou_prive(): void
    {
        $this->postJson('/api/admin/etablissements', ['nom' => 'Université A', 'categorie' => 'universite', 'type' => 'public'])
            ->assertCreated();

        $this->postJson('/api/admin/etablissements', ['nom' => 'Université B', 'categorie' => 'universite', 'type' => 'autre'])
            ->assertJsonValidationErrors('type');
    }

    public function test_un_etablissement_est_une_universite_une_ecole_ou_un_institut(): void
    {
        $this->postJson('/api/admin/etablissements', ['nom' => 'École A', 'categorie' => 'ecole', 'type' => 'prive'])
            ->assertCreated()
            ->assertJsonPath('data.categorie', 'ecole');

        $this->postJson('/api/admin/etablissements', ['nom' => 'Lycée B', 'categorie' => 'lycee', 'type' => 'public'])
            ->assertJsonValidationErrors('categorie');
        $this->postJson('/api/admin/etablissements', ['nom' => 'Sans catégorie', 'type' => 'public'])
            ->assertJsonValidationErrors('categorie');
    }

    public function test_une_filiere_appartient_a_un_etablissement(): void
    {
        $a = Etablissement::factory()->create();
        $b = Etablissement::factory()->create();

        $this->postJson('/api/admin/filieres', ['etablissement_id' => $a->id, 'libelle' => 'Informatique'])
            ->assertCreated()
            ->assertJsonPath('data.etablissement.nom', $a->nom);

        // Même intitulé refusé dans le même établissement…
        $this->postJson('/api/admin/filieres', ['etablissement_id' => $a->id, 'libelle' => 'Informatique'])
            ->assertJsonValidationErrors(['libelle' => 'Cet établissement a déjà une filière avec cet intitulé.']);

        // … mais accepté dans un autre.
        $this->postJson('/api/admin/filieres', ['etablissement_id' => $b->id, 'libelle' => 'Informatique'])
            ->assertCreated();
    }

    public function test_un_etablissement_avec_des_filieres_ne_peut_pas_etre_supprime(): void
    {
        $filiere = Filiere::factory()->create();

        $this->deleteJson("/api/admin/etablissements/{$filiere->etablissement_id}")
            ->assertStatus(409)
            ->assertJsonPath('message', 'Suppression impossible : cet élément est encore utilisé ailleurs.');

        $this->assertModelExists($filiere->etablissement);
    }

    public function test_ajout_d_un_niveau(): void
    {
        $cycle = Cycle::where('code', Cycle::SUPERIEUR)->first();

        $this->postJson('/api/admin/niveaux', [
            'cycle_id' => $cycle->id,
            'code' => 'bts1',
            'libelle' => 'BTS 1re année',
            'ordre' => 10,
            'premier_semestre' => 1,
            'diplome' => 'BTS',
        ])->assertCreated()
            ->assertJsonPath('data.cycle.code', 'superieur')
            ->assertJsonPath('data.diplome', 'BTS');

        $this->postJson('/api/admin/niveaux', [
            'cycle_id' => $cycle->id,
            'code' => 'BTS 2',
            'libelle' => 'BTS 2e année',
            'ordre' => 11,
            'premier_semestre' => 3,
        ])->assertJsonValidationErrors('code');
    }

    public function test_premier_semestre_obligatoire_dans_le_superieur_seulement(): void
    {
        $superieur = Cycle::where('code', Cycle::SUPERIEUR)->first();
        $moyen = Cycle::where('code', Cycle::MOYEN)->first();

        $this->postJson('/api/admin/niveaux', ['cycle_id' => $superieur->id, 'code' => 'dut1', 'libelle' => 'DUT 1', 'ordre' => 12])
            ->assertJsonValidationErrors(['premier_semestre' => 'Le premier semestre est obligatoire dans le supérieur.']);

        $this->postJson('/api/admin/niveaux', ['cycle_id' => $moyen->id, 'code' => 'cm2', 'libelle' => 'X', 'ordre' => 9, 'premier_semestre' => 1])
            ->assertJsonValidationErrors(['premier_semestre' => 'Les semestres ne concernent que le supérieur.']);
    }

    public function test_le_diplome_ne_concerne_que_le_superieur(): void
    {
        $moyen = Cycle::where('code', Cycle::MOYEN)->first();

        $this->postJson('/api/admin/niveaux', ['cycle_id' => $moyen->id, 'code' => 'cm2', 'libelle' => 'X', 'ordre' => 9, 'diplome' => 'Licence'])
            ->assertJsonValidationErrors(['diplome' => 'Le diplôme ne concerne que le supérieur.']);
    }

    public function test_les_niveaux_standard_ont_leur_diplome(): void
    {
        $this->assertSame('Licence', $this->niveau('l3')->diplome);
        $this->assertSame('Master', $this->niveau('m1')->diplome);
        $this->assertNull($this->niveau('3e')->diplome);
    }

    public function test_les_niveaux_du_superieur_suivent_la_numerotation_lmd(): void
    {
        $this->assertSame([1, 2], $this->niveau('l1')->semestres());
        $this->assertSame([9, 10], $this->niveau('m2')->semestres());
        $this->assertSame([], $this->niveau('3e')->semestres());
    }

    public function test_une_serie_supprimee_disparait(): void
    {
        $serie = Serie::factory()->create();

        $this->deleteJson("/api/admin/series/{$serie->id}")->assertNoContent();
        $this->assertModelMissing($serie);
    }
}
