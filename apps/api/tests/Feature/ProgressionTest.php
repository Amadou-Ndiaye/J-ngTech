<?php

namespace Tests\Feature;

use App\Models\Reglage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\CreeDuContenu;
use Tests\TestCase;

/** Étape 6 : niveaux de maîtrise et recommandations expliquées. */
class ProgressionTest extends TestCase
{
    use CreeDuContenu, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->preparerEleve();
    }

    /** @return list<array<string, mixed>> */
    private function recommandations(): array
    {
        return $this->getJson('/api/catalogue')->assertOk()->json('data.recommandations');
    }

    public function test_apres_un_quiz_rate_une_recommandation_revoir_apparait(): void
    {
        $chapitre = $this->chapitre('Fractions');
        $lecon = $this->lecon($chapitre);
        $quiz = $this->exercice($chapitre, 1, ['titre' => 'Quiz Fractions']);

        $this->repondre($quiz, 0);

        $recos = collect($this->recommandations());
        $revoir = $recos->firstWhere('type', 'revoir_chapitre');
        $this->assertSame('Revoir le chapitre « Fractions »', $revoir['titre']);
        $this->assertSame('Score de 0 % au quiz « Quiz Fractions »', $revoir['raison']);
        $this->assertSame(['page' => 'lecon', 'id' => $lecon->id], $revoir['lien']);
        $this->assertSame('refaire_exercice', $recos->firstWhere('type', 'refaire_exercice')['type']);
    }

    public function test_niveaux_de_maitrise_selon_les_seuils(): void
    {
        $chapitre = $this->chapitre();
        $quiz = $this->exercice($chapitre);

        $this->repondre($quiz, 1);
        $this->getJson('/api/catalogue')
            ->assertJsonPath('data.matieres.0.score', 50)
            ->assertJsonPath('data.matieres.0.maitrise', 'en_cours');

        $this->repondre($quiz, 2);
        $this->getJson("/api/matieres/{$this->maths3e->id}")
            ->assertJsonPath('data.chapitres.0.score', 100)
            ->assertJsonPath('data.chapitres.0.maitrise', 'maitrise')
            ->assertJsonPath('data.chapitres.0.exercices.0.score', 100);

        // Seuils réglables par l'administrateur.
        Reglage::where('cle', 'seuil_a_revoir')->update(['valeur' => 60]);
        $this->repondre($quiz, 1);
        $this->getJson('/api/catalogue')->assertJsonPath('data.matieres.0.maitrise', 'a_revoir');
    }

    public function test_chapitre_maitrise_conseille_le_suivant(): void
    {
        $premier = $this->chapitre('Fractions', 1);
        $suivant = $this->chapitre('Puissances', 2);
        $leconSuivante = $this->lecon($suivant);

        $this->repondre($this->exercice($premier), 2);

        $reco = collect($this->recommandations())->firstWhere('type', 'chapitre_suivant');
        $this->assertSame('Passer au chapitre « Puissances »', $reco['titre']);
        $this->assertSame('Chapitre « Fractions » maîtrisé (100 %)', $reco['raison']);
        $this->assertSame($leconSuivante->id, $reco['lien']['id']);
    }

    public function test_reprendre_une_lecon_commencee(): void
    {
        $lecon = $this->lecon($this->chapitre());
        $this->getJson("/api/lecons/{$lecon->id}");

        $reco = collect($this->recommandations())->firstWhere('type', 'reprendre_lecon');
        $this->assertSame('Reprendre la leçon « Leçon 1 »', $reco['titre']);
        $this->assertStringContainsString('non terminée', $reco['raison']);

        $this->postJson("/api/lecons/{$lecon->id}/terminee");
        $this->assertNull(collect($this->recommandations())->firstWhere('type', 'reprendre_lecon'));
    }

    public function test_aucune_recommandation_au_depart(): void
    {
        $this->chapitre();

        $this->assertSame([], $this->recommandations());
    }
}
