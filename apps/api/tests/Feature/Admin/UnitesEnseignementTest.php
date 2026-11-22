<?php

namespace Tests\Feature\Admin;

use App\Models\Filiere;
use App\Models\Matiere;
use App\Models\Parcours;
use App\Models\Programme;
use App\Models\UniteEnseignement;
use App\Models\User;

/** Unités d'enseignement (UE) du supérieur : administration et affichage à l'apprenant. */
class UnitesEnseignementTest extends AdminTestCase
{
    private function ue(array $autres = []): UniteEnseignement
    {
        return UniteEnseignement::create([
            'niveau_id' => $this->niveau('l1')->id,
            'semestre' => 1,
            'code' => 'UE1',
            'libelle' => 'Mathématiques fondamentales',
            'credits' => 12,
            'ordre' => 1,
            ...$autres,
        ]);
    }

    private function module(string $matiere, ?UniteEnseignement $ue = null): Programme
    {
        return Programme::create([
            'matiere_id' => Matiere::factory()->create(['libelle' => $matiere])->id,
            'niveau_id' => $this->niveau('l1')->id,
            'semestre' => 1,
            'unite_enseignement_id' => $ue?->id,
        ]);
    }

    public function test_creer_une_ue_du_superieur(): void
    {
        $this->postJson('/api/admin/unites-enseignement', [
            'niveau_id' => $this->niveau('l1')->id,
            'semestre' => 2,
            'code' => 'UE3',
            'libelle' => 'Programmation',
            'credits' => 6,
            'ordre' => 3,
        ])->assertCreated()
            ->assertJsonPath('data.intitule', 'UE3 – Programmation')
            ->assertJsonPath('data.niveau', 'Licence 1')
            ->assertJsonPath('data.nombre_modules', 0);
    }

    public function test_pas_d_ue_au_college_ni_hors_des_semestres_du_niveau(): void
    {
        $this->postJson('/api/admin/unites-enseignement', [
            'niveau_id' => $this->niveau('3e')->id, 'semestre' => 1, 'libelle' => 'X', 'ordre' => 1,
        ])->assertJsonValidationErrors(['niveau_id' => 'Les unités d’enseignement ne concernent que le supérieur.']);

        $this->postJson('/api/admin/unites-enseignement', [
            'niveau_id' => $this->niveau('l1')->id, 'semestre' => 3, 'libelle' => 'X', 'ordre' => 1,
        ])->assertJsonValidationErrors(['semestre' => 'En Licence 1, le semestre est S1 ou S2.']);
    }

    public function test_rattacher_un_module_a_son_ue(): void
    {
        $ue = $this->ue();

        $this->postJson('/api/admin/programmes', [
            'matiere_id' => Matiere::factory()->create()->id,
            'niveau_id' => $this->niveau('l1')->id,
            'semestre' => 1,
            'unite_enseignement_id' => $ue->id,
        ])->assertCreated()->assertJsonPath('data.unite_enseignement', 'UE1 – Mathématiques fondamentales');
    }

    public function test_le_module_et_son_ue_doivent_correspondre(): void
    {
        $ue = $this->ue();
        $matiere = Matiere::factory()->create();

        // Autre semestre.
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $matiere->id, 'niveau_id' => $this->niveau('l1')->id, 'semestre' => 2,
            'unite_enseignement_id' => $ue->id,
        ])->assertJsonValidationErrors(['unite_enseignement_id' => 'Cette UE ne correspond pas au niveau, au semestre ou à la filière du module.']);

        // UE propre à une autre filière.
        $ueFiliere = $this->ue(['filiere_id' => Filiere::factory()->create()->id]);
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $matiere->id, 'niveau_id' => $this->niveau('l1')->id, 'semestre' => 1,
            'filiere_id' => Filiere::factory()->create()->id, 'unite_enseignement_id' => $ueFiliere->id,
        ])->assertJsonValidationErrors('unite_enseignement_id');

        // Pas d'UE au collège.
        $this->postJson('/api/admin/programmes', [
            'matiere_id' => $matiere->id, 'niveau_id' => $this->niveau('3e')->id, 'unite_enseignement_id' => $ue->id,
        ])->assertJsonValidationErrors('unite_enseignement_id');
    }

    public function test_une_ue_avec_des_modules_ne_change_pas_de_semestre(): void
    {
        $ue = $this->ue();
        $this->module('Algèbre', $ue);

        $this->putJson("/api/admin/unites-enseignement/{$ue->id}", [
            'niveau_id' => $this->niveau('l1')->id, 'semestre' => 2, 'libelle' => 'X', 'ordre' => 1,
        ])->assertJsonValidationErrors('niveau_id');

        // Renommer reste possible.
        $this->putJson("/api/admin/unites-enseignement/{$ue->id}", [
            'niveau_id' => $this->niveau('l1')->id, 'semestre' => 1, 'libelle' => 'Maths', 'ordre' => 1,
        ])->assertOk()->assertJsonPath('data.nombre_modules', 1);
    }

    public function test_supprimer_une_ue_garde_ses_modules(): void
    {
        $ue = $this->ue();
        $module = $this->module('Algèbre', $ue);

        $this->deleteJson("/api/admin/unites-enseignement/{$ue->id}")->assertNoContent();

        $this->assertModelExists($module);
        $this->assertNull($module->fresh()->unite_enseignement_id);
    }

    public function test_l_apprenant_voit_l_ue_de_chaque_module(): void
    {
        $ue = $this->ue();
        $algebre = $this->module('Algèbre', $ue);
        $this->module('Anglais');

        $etudiant = User::factory()->create();
        Parcours::forceCreate(['user_id' => $etudiant->id, 'niveau_id' => $this->niveau('l1')->id, 'semestre' => 1]);
        $this->actingAs($etudiant);

        $matieres = collect($this->getJson('/api/catalogue')->assertOk()->json('data.matieres'))->keyBy('libelle');
        $this->assertSame(['id' => $ue->id, 'code' => 'UE1', 'libelle' => 'Mathématiques fondamentales', 'credits' => 12, 'ordre' => 1], $matieres['Algèbre']['ue']);
        $this->assertNull($matieres['Anglais']['ue']);

        $this->getJson("/api/matieres/{$algebre->id}")->assertJsonPath('data.ue', 'UE1 – Mathématiques fondamentales');
    }
}
