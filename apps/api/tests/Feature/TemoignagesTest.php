<?php

namespace Tests\Feature;

use App\Models\Temoignage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Témoignages : publication seulement avec les accords, et rien de sensible envoyé au site. */
class TemoignagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
    }

    private function donnees(array $autres = []): array
    {
        return [
            'prenom' => 'Awa',
            'classe' => 'Licence 1',
            'texte' => 'Je révise à mon rythme.',
            'ordre' => 1,
            'est_mineur' => false,
            'accord_personne' => true,
            'accord_parental' => false,
            'publie' => true,
            ...$autres,
        ];
    }

    public function test_aucun_temoignage_au_depart(): void
    {
        $this->getJson('/api/temoignages')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_seuls_les_temoignages_publies_sont_visibles_sans_les_accords(): void
    {
        Temoignage::create($this->donnees());
        Temoignage::create($this->donnees(['prenom' => 'Brouillon', 'publie' => false]));

        $this->getJson('/api/temoignages')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.prenom', 'Awa')
            ->assertJsonMissingPath('data.0.accord_personne')
            ->assertJsonMissingPath('data.0.est_mineur');
    }

    public function test_publication_refusee_sans_l_accord_de_la_personne(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $this->postJson('/api/admin/temoignages', $this->donnees(['accord_personne' => false]))
            ->assertUnprocessable()
            ->assertJsonPath('errors.publie.0', 'Publication impossible : cochez d’abord l’accord écrit de la personne.');

        // En brouillon (non publié), l'enregistrement reste possible.
        $this->postJson('/api/admin/temoignages', $this->donnees(['accord_personne' => false, 'publie' => false]))
            ->assertCreated();
    }

    public function test_un_mineur_exige_l_accord_parental(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $this->postJson('/api/admin/temoignages', $this->donnees(['est_mineur' => true]))
            ->assertUnprocessable()
            ->assertJsonPath('errors.publie.0', 'Publication impossible : pour un mineur, l’accord écrit d’un parent ou tuteur est obligatoire.');

        $this->postJson('/api/admin/temoignages', $this->donnees(['est_mineur' => true, 'accord_parental' => true]))
            ->assertCreated()
            ->assertJsonPath('data.publie', true);
    }

    public function test_un_majeur_n_a_pas_besoin_de_la_case_parentale(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $this->postJson('/api/admin/temoignages', $this->donnees(['accord_parental' => null]))
            ->assertCreated()
            ->assertJsonPath('data.accord_parental', false);
    }

    public function test_un_apprenant_ne_peut_pas_gerer_les_temoignages(): void
    {
        $this->actingAs(User::factory()->create());

        $this->getJson('/api/admin/temoignages')->assertForbidden();
    }
}
