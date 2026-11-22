<?php

namespace Tests\Feature;

use App\Models\Lecture;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Programme;
use App\Models\Reglage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Étapes 4 et 7 : lecture des leçons, statuts, accès gratuit et Premium. */
class ContenusTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
    }

    public function test_une_lecon_de_demonstration_est_publiee_et_lue(): void
    {
        $lecon = $this->lecon($this->chapitre());

        $this->getJson("/api/lecons/{$lecon->id}")
            ->assertOk()
            ->assertJsonPath('data.titre', 'Leçon 1')
            ->assertJsonPath('data.statut', 'demonstration')
            ->assertJsonPath('data.contenu', 'Texte avec une formule $x^2$.')
            ->assertJsonPath('data.matiere.libelle', 'Mathématiques');
    }

    public function test_une_lecon_non_publiee_est_introuvable(): void
    {
        $lecon = $this->lecon($this->chapitre(), 1, ['publie' => false]);

        $this->getJson("/api/lecons/{$lecon->id}")->assertNotFound();
    }

    public function test_une_lecon_hors_parcours_est_refusee(): void
    {
        $autre = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Physique'])->id,
            'niveau_id' => Niveau::where('code', '4e')->value('id'),
        ]);
        $lecon = $this->lecon($this->chapitre('Forces', 1, $autre));

        $this->getJson("/api/lecons/{$lecon->id}")
            ->assertForbidden()
            ->assertJsonPath('message', 'Ce contenu ne fait pas partie de votre parcours.');
        $this->getJson("/api/matieres/{$autre->id}")->assertForbidden();
    }

    public function test_gratuit_seules_les_premieres_lecons_sont_ouvertes(): void
    {
        $chapitre = $this->chapitre();
        $lecons = collect([1, 2, 3])->map(fn ($n) => $this->lecon($chapitre, $n));

        $this->getJson("/api/lecons/{$lecons[1]->id}")->assertOk();
        $this->getJson("/api/lecons/{$lecons[2]->id}")
            ->assertForbidden()
            ->assertJsonPath('premium', true);

        // La limite est réglable sans toucher au code.
        Reglage::where('cle', 'lecons_gratuites_par_chapitre')->update(['valeur' => 3]);
        $this->getJson("/api/lecons/{$lecons[2]->id}")->assertOk();
    }

    public function test_une_lecon_marquee_premium_est_fermee_au_gratuit(): void
    {
        $lecon = $this->lecon($this->chapitre(), 1, ['premium' => true]);

        $this->getJson("/api/lecons/{$lecon->id}")->assertForbidden()->assertJsonPath('premium', true);
    }

    public function test_le_premium_ouvre_tout_puis_expire_automatiquement(): void
    {
        $lecon = $this->lecon($this->chapitre(), 1, ['premium' => true]);

        $this->rendrePremium($this->eleve);
        $this->getJson("/api/lecons/{$lecon->id}")->assertOk();
        $this->getJson('/api/moi')->assertJsonPath('data.premium_jusqu_au', now()->addDays(30)->toDateString());

        // Abonnement terminé hier : plus d'accès, sans aucune action de l'administrateur.
        $this->eleve->abonnements()->update(['fin' => now()->subDay()->toDateString()]);
        $this->getJson("/api/lecons/{$lecon->id}")->assertForbidden();
        $this->getJson('/api/moi')->assertJsonPath('data.premium_jusqu_au', null);
    }

    public function test_le_plan_de_la_matiere_est_visible_avec_les_acces(): void
    {
        $chapitre = $this->chapitre();
        foreach ([1, 2, 3] as $n) {
            $this->lecon($chapitre, $n);
        }
        $this->lecon($chapitre, 4, ['publie' => false]);
        $this->exercice($chapitre, 1);
        $this->exercice($chapitre, 2);

        $this->getJson("/api/matieres/{$this->maths3e->id}")
            ->assertOk()
            ->assertJsonPath('data.matiere', 'Mathématiques')
            ->assertJsonCount(3, 'data.chapitres.0.lecons')
            ->assertJsonPath('data.chapitres.0.lecons.1.ouverte', true)
            ->assertJsonPath('data.chapitres.0.lecons.2.ouverte', false)
            ->assertJsonPath('data.chapitres.0.exercices.0.ouvert', true)
            ->assertJsonPath('data.chapitres.0.exercices.1.ouvert', false);
    }

    public function test_ouvrir_puis_terminer_une_lecon(): void
    {
        $lecon = $this->lecon($this->chapitre());

        $this->getJson("/api/lecons/{$lecon->id}")->assertJsonPath('data.terminee', false);
        $this->assertDatabaseHas('lectures', ['lecon_id' => $lecon->id, 'terminee_at' => null]);

        $this->postJson("/api/lecons/{$lecon->id}/terminee")->assertNoContent();
        $this->assertNotNull(Lecture::first()->terminee_at);
        $this->getJson("/api/matieres/{$this->maths3e->id}")->assertJsonPath('data.chapitres.0.lecons.0.etat', 'terminee');
    }

    public function test_navigation_entre_les_lecons_du_chapitre(): void
    {
        $chapitre = $this->chapitre();
        [$a, $b] = [$this->lecon($chapitre, 1), $this->lecon($chapitre, 2)];

        $this->getJson("/api/lecons/{$a->id}")
            ->assertJsonPath('data.precedente_id', null)
            ->assertJsonPath('data.suivante_id', $b->id);
    }
}
