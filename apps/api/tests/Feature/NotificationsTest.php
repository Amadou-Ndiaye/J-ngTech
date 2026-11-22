<?php

namespace Tests\Feature;

use App\Models\Niveau;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Notifications internes : Premium activé, Premium qui expire, nouvelles leçons. */
class NotificationsTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
        // L'élève s'est inscrit avant l'ajout des leçons de chaque test.
        $this->eleve->forceFill(['created_at' => now()->subDay()])->save();
    }

    public function test_reservees_aux_utilisateurs_connectes(): void
    {
        auth()->guard('web')->logout();

        $this->getJson('/api/moi/notifications')->assertUnauthorized();
    }

    public function test_aucune_notification_au_depart(): void
    {
        $this->getJson('/api/moi/notifications')
            ->assertOk()
            ->assertJsonPath('data', [])
            ->assertJsonPath('non_lues', 0);
    }

    public function test_activation_du_premium(): void
    {
        $this->rendrePremium($this->eleve, '-1 day', '+30 days');
        $fin = now()->addDays(30)->format('d/m/Y');

        $this->getJson('/api/moi/notifications')
            ->assertJsonPath('non_lues', 1)
            ->assertJsonPath('data.0.genre', 'premium_active')
            ->assertJsonPath('data.0.titre', 'Votre Premium est activé')
            ->assertJsonPath('data.0.message', "Toutes les leçons et tous les exercices sont ouverts jusqu’au {$fin}.")
            ->assertJsonPath('data.0.lue', false);
    }

    public function test_un_abonnement_deja_termine_ne_previent_pas(): void
    {
        $this->rendrePremium($this->eleve, '-60 days', '-30 days');

        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 0);
    }

    public function test_premium_qui_expire_dans_la_semaine_une_seule_fois(): void
    {
        $this->rendrePremium($this->eleve, '-20 days', '+5 days');

        $reponse = $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 2);
        $this->assertContains('premium_expire', $reponse->json('data.*.genre'));

        // Deuxième visite : pas de doublon.
        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 2);
    }

    public function test_premium_loin_de_sa_fin_ne_previent_pas_de_l_expiration(): void
    {
        $this->rendrePremium($this->eleve, '-1 day', '+30 days');

        $genres = $this->getJson('/api/moi/notifications')->json('data.*.genre');
        $this->assertNotContains('premium_expire', $genres);
    }

    public function test_nouvelles_lecons_du_parcours_regroupees_par_matiere(): void
    {
        $chapitre = $this->chapitre();
        $this->lecon($chapitre, 1);
        $this->lecon($chapitre, 2);
        $this->lecon($chapitre, 3, ['publie' => false]);

        $this->getJson('/api/moi/notifications')
            ->assertJsonPath('non_lues', 1)
            ->assertJsonPath('data.0.genre', 'nouvelles_lecons')
            ->assertJsonPath('data.0.titre', '2 nouvelles leçons en Mathématiques')
            ->assertJsonPath('data.0.lien', "/matieres/{$this->maths3e->id}");

        // Déjà signalées : rien de plus à la visite suivante.
        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 1);
    }

    public function test_effacer_les_notifications_ne_fait_pas_revenir_les_anciennes_lecons(): void
    {
        $this->lecon($this->chapitre());
        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 1);

        // Ex. nettoyage automatique des notifications lues après 90 jours.
        $this->eleve->notifications()->delete();

        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 0);
    }

    public function test_une_lecon_ajoutee_apres_la_verification_est_signalee(): void
    {
        $chapitre = $this->chapitre();
        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 0);

        $this->travel(1)->minutes();
        $this->lecon($chapitre, 1, ['titre' => 'Thalès']);

        $this->getJson('/api/moi/notifications')
            ->assertJsonPath('non_lues', 1)
            ->assertJsonPath('data.0.titre', 'Nouvelle leçon en Mathématiques');
    }

    public function test_les_lecons_d_avant_l_inscription_ne_sont_pas_nouvelles(): void
    {
        $this->lecon($this->chapitre());
        $this->eleve->forceFill(['created_at' => now()->addMinute()])->save();

        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 0);
    }

    public function test_les_lecons_d_un_autre_parcours_sont_ignorees(): void
    {
        $autre = $this->maths3e->replicate();
        $autre->niveau_id = Niveau::where('code', '6e')->value('id');
        $autre->save();
        $this->lecon($this->chapitre('Fractions', 1, $autre));

        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 0);
    }

    public function test_marquer_lue_puis_tout_lire(): void
    {
        $this->rendrePremium($this->eleve, '-20 days', '+5 days');
        $ids = $this->getJson('/api/moi/notifications')->json('data.*.id');

        $this->postJson("/api/moi/notifications/{$ids[0]}/lue")->assertNoContent();
        $this->getJson('/api/moi/notifications')->assertJsonPath('non_lues', 1);

        $this->postJson('/api/moi/notifications/tout-lire')->assertNoContent();
        $this->getJson('/api/moi/notifications')
            ->assertJsonPath('non_lues', 0)
            ->assertJsonPath('data.0.lue', true);
    }

    public function test_impossible_de_lire_la_notification_d_un_autre(): void
    {
        $autre = User::factory()->create();
        $this->rendrePremium($autre);
        $id = $autre->notifications()->value('id');

        $this->postJson("/api/moi/notifications/{$id}/lue")->assertNotFound();
        $this->assertNull($autre->notifications()->value('read_at'));
    }

    public function test_supprimer_son_compte_efface_ses_notifications(): void
    {
        $this->rendrePremium($this->eleve);
        $this->assertSame(1, $this->eleve->notifications()->count());

        $this->deleteJson('/api/moi', ['password' => 'motdepasse1'])->assertNoContent();

        $this->assertDatabaseCount('notifications', 0);
    }
}
