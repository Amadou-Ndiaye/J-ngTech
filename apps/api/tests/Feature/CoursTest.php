<?php

namespace Tests\Feature;

use App\Models\Lecon;
use App\Models\Lecture;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Cours mis en avant sur la page d'accueil : populaires et gratuits. */
class CoursTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    private Programme $francais;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
        $this->francais = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Français'])->id,
            'niveau_id' => Niveau::where('code', '3e')->value('id'),
        ]);
    }

    private function lu(User $utilisateur, Lecon $lecon): void
    {
        Lecture::create(['user_id' => $utilisateur->id, 'lecon_id' => $lecon->id]);
    }

    public function test_un_visiteur_voit_les_cours_avec_des_lecons_publiees(): void
    {
        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);
        $this->lecon($chapitre, 3, ['publie' => false]);
        $this->exercice($chapitre);
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/cours')
            ->assertOk()
            ->assertJsonCount(1, 'data.populaires')
            ->assertJsonPath('data.populaires.0.matiere', 'Mathématiques')
            ->assertJsonPath('data.populaires.0.cycle', 'moyen')
            ->assertJsonPath('data.populaires.0.chapitres', 1)
            ->assertJsonPath('data.populaires.0.lecons', 2)
            ->assertJsonPath('data.populaires.0.exercices', 1)
            ->assertJsonMissingPath('data.populaires.0.apprenants');
    }

    public function test_sans_apprenant_les_cours_les_plus_fournis_sans_parler_de_popularite(): void
    {
        $maths = $this->chapitre();
        $this->lecon($maths, 1);
        $francais = $this->chapitre('Grammaire', 1, $this->francais);
        $this->lecon($francais, 1);
        $this->lecon($francais, 2);

        $this->getJson('/api/cours')
            ->assertJsonPath('data.selon_les_apprenants', false)
            ->assertJsonPath('data.populaires.0.matiere', 'Français')
            ->assertJsonPath('data.populaires.1.matiere', 'Mathématiques');
    }

    public function test_les_populaires_sont_les_cours_suivis_par_le_plus_d_apprenants(): void
    {
        $leconMaths = $this->lecon($this->chapitre(), 1);
        $francais = $this->chapitre('Grammaire', 1, $this->francais);
        $leconFrancais = $this->lecon($francais, 1);
        $this->lecon($francais, 2);

        $this->lu($this->eleve, $leconMaths);
        $this->lu(User::factory()->create(), $leconMaths);
        $this->lu(User::factory()->create(), $leconFrancais);
        // Les administrateurs ne comptent pas.
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        $this->lu($admin, $leconFrancais);
        $this->lu(User::factory()->create(['role' => User::ROLE_ADMIN]), $leconFrancais);

        $this->getJson('/api/cours')
            ->assertJsonPath('data.selon_les_apprenants', true)
            ->assertJsonCount(2, 'data.populaires')
            ->assertJsonPath('data.populaires.0.matiere', 'Mathématiques')
            ->assertJsonPath('data.populaires.1.matiere', 'Français');
    }

    public function test_un_cours_que_personne_ne_suit_n_est_pas_populaire(): void
    {
        $this->lu($this->eleve, $this->lecon($this->chapitre(), 1));
        $this->lecon($this->chapitre('Grammaire', 1, $this->francais), 1);

        $this->getJson('/api/cours')
            ->assertJsonCount(1, 'data.populaires')
            ->assertJsonPath('data.populaires.0.matiere', 'Mathématiques');
    }

    public function test_les_cours_gratuits_n_ont_aucune_lecon_premium(): void
    {
        $this->lecon($this->chapitre(), 1, ['premium' => true]);
        $this->lecon($this->chapitre('Grammaire', 1, $this->francais), 1);

        $this->getJson('/api/cours')
            ->assertJsonCount(1, 'data.gratuits')
            ->assertJsonPath('data.gratuits.0.matiere', 'Français');
    }

    public function test_un_cours_sans_lecon_publiee_n_apparait_pas(): void
    {
        $this->lecon($this->chapitre(), 1, ['publie' => false]);

        $this->getJson('/api/cours')
            ->assertOk()
            ->assertJsonCount(0, 'data.populaires')
            ->assertJsonCount(0, 'data.gratuits');
    }
}
