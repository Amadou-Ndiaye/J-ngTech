<?php

namespace Tests\Feature\Admin;

use App\Models\Chapitre;
use App\Models\Exercice;
use App\Models\Matiere;
use App\Models\Programme;
use App\Models\Reglage;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

/** Administration des contenus, du Premium, des réglages et des utilisateurs. */
class ContenusAdminTest extends AdminTestCase
{
    private Chapitre $chapitre;

    protected function setUp(): void
    {
        parent::setUp();
        $programme = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Mathématiques'])->id,
            'niveau_id' => $this->niveau('3e')->id,
        ]);
        $this->chapitre = Chapitre::create(['programme_id' => $programme->id, 'titre' => 'Équations', 'ordre' => 1]);
    }

    private function lecon(array $autres = []): array
    {
        return [
            'chapitre_id' => $this->chapitre->id,
            'titre' => 'Résoudre $ax + b = 0$',
            'ordre' => 1,
            'contenu' => 'Contenu',
            'statut' => 'demonstration',
            'source' => null,
            'premium' => false,
            'publie' => true,
            ...$autres,
        ];
    }

    public function test_creer_un_chapitre(): void
    {
        $this->postJson('/api/admin/chapitres', [
            'programme_id' => $this->chapitre->programme_id,
            'titre' => 'Fractions',
            'ordre' => 2,
        ])->assertCreated()->assertJsonPath('data.programme', '3e · Mathématiques');
    }

    public function test_creer_et_publier_une_lecon_de_demonstration(): void
    {
        $this->postJson('/api/admin/lecons', $this->lecon())
            ->assertCreated()
            ->assertJsonPath('data.chapitre', '3e · Mathématiques · Équations')
            ->assertJsonPath('data.publie', true);
    }

    public function test_un_contenu_valide_exige_une_source(): void
    {
        $this->postJson('/api/admin/lecons', $this->lecon(['statut' => 'valide']))
            ->assertJsonValidationErrors(['source' => 'Indiquez la source de référence : elle est obligatoire pour un contenu validé.']);

        $this->postJson('/api/admin/lecons', $this->lecon(['statut' => 'valide', 'source' => 'Manuel X, p. 12']))
            ->assertCreated();
    }

    public function test_un_chapitre_avec_des_lecons_ne_peut_pas_etre_supprime(): void
    {
        $this->postJson('/api/admin/lecons', $this->lecon());

        $this->deleteJson("/api/admin/chapitres/{$this->chapitre->id}")->assertStatus(409);
    }

    public function test_question_avec_choix_saisis_un_par_ligne(): void
    {
        $exercice = Exercice::create(['chapitre_id' => $this->chapitre->id, 'titre' => 'Quiz', 'ordre' => 1, 'premium' => false, 'publie' => true]);
        $donnees = [
            'exercice_id' => $exercice->id,
            'ordre' => 1,
            'enonce' => 'Combien font $2 + 2$ ?',
            'choix' => "3\n4\n\n5\n",
            'bonne_reponse' => 2,
        ];

        $this->postJson('/api/admin/questions', $donnees)
            ->assertCreated()
            ->assertJsonPath('data.choix', "3\n4\n5");
        $this->assertSame(['3', '4', '5'], $exercice->questions()->first()->choix);

        $this->postJson('/api/admin/questions', [...$donnees, 'bonne_reponse' => 4])
            ->assertJsonValidationErrors(['bonne_reponse' => 'La bonne réponse doit être le numéro d\'une des lignes de choix.']);
        $this->postJson('/api/admin/questions', [...$donnees, 'choix' => 'seul'])
            ->assertJsonValidationErrors('choix');
    }

    public function test_activer_le_premium_avec_des_dates(): void
    {
        $eleve = User::factory()->create();

        $this->postJson('/api/admin/abonnements', [
            'user_id' => $eleve->id,
            'formule' => 'mensuelle',
            'debut' => now()->toDateString(),
            'fin' => now()->addMonth()->toDateString(),
        ])->assertCreated()->assertJsonPath('data.actif', true);
        $this->assertTrue($eleve->estPremium());

        $this->postJson('/api/admin/abonnements', [
            'user_id' => $eleve->id,
            'formule' => 'annuelle',
            'debut' => '2026-12-01',
            'fin' => '2026-11-01',
        ])->assertJsonValidationErrors(['fin' => 'La date de fin doit être après la date de début.']);
    }

    public function test_regler_les_limites_et_les_seuils(): void
    {
        $limite = Reglage::where('cle', 'lecons_gratuites_par_chapitre')->first();
        $this->putJson("/api/admin/reglages/{$limite->id}", ['valeur' => 3])->assertOk();
        $this->assertSame(3, Reglage::valeur('lecons_gratuites_par_chapitre'));

        $seuilBas = Reglage::where('cle', 'seuil_a_revoir')->first();
        $this->putJson("/api/admin/reglages/{$seuilBas->id}", ['valeur' => 90])
            ->assertJsonValidationErrors(['valeur' => 'Le seuil « À revoir » doit rester inférieur au seuil « Maîtrisé ».']);
        $this->postJson('/api/admin/reglages', ['valeur' => 1])->assertMethodNotAllowed();
    }

    public function test_reinitialiser_le_mot_de_passe_d_un_apprenant(): void
    {
        $eleve = User::factory()->create(['remember_token' => 'ancien-jeton']);

        $this->putJson("/api/admin/utilisateurs/{$eleve->id}", ['nouveau_mot_de_passe' => 'nouveau123'])->assertOk();
        $this->assertTrue(Hash::check('nouveau123', $eleve->fresh()->password));
        // Les appareils « restés connectés » avec l'ancien mot de passe sont déconnectés.
        $this->assertNotSame('ancien-jeton', $eleve->fresh()->remember_token);

        $this->putJson("/api/admin/utilisateurs/{$eleve->id}", ['nouveau_mot_de_passe' => 'court'])
            ->assertJsonValidationErrors('nouveau_mot_de_passe');
    }

    public function test_la_liste_des_utilisateurs_donne_le_telephone_ou_l_e_mail(): void
    {
        User::factory()->create(['telephone' => '+221771112233']);
        User::factory()->create(['telephone' => null, 'email' => 'awa@exemple.com']);

        $contacts = collect($this->getJson('/api/admin/utilisateurs')->assertOk()->json('data'))->pluck('contact');

        $this->assertContains('+221771112233', $contacts);
        $this->assertContains('awa@exemple.com', $contacts);
    }

    public function test_statistiques_simples(): void
    {
        User::factory()->count(2)->create();

        $this->getJson('/api/admin/statistiques')
            ->assertOk()
            ->assertJsonPath('data.inscrits', 2)
            ->assertJsonPath('data.premium_actifs', 0);
    }

    public function test_un_apprenant_n_accede_pas_aux_contenus_admin(): void
    {
        $this->actingAs(User::factory()->create());

        $this->getJson('/api/admin/lecons')->assertForbidden();
        $this->getJson('/api/admin/abonnements')->assertForbidden();
    }
}
