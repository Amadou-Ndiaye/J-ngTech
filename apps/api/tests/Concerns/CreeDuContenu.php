<?php

namespace Tests\Concerns;

use App\Models\Abonnement;
use App\Models\Chapitre;
use App\Models\Exercice;
use App\Models\Lecon;
use App\Models\Matiere;
use App\Models\Niveau;
use App\Models\Parcours;
use App\Models\Programme;
use App\Models\Question;
use App\Models\User;
use Database\Seeders\StructureSeeder;

/** Outils de test : un collégien de 3e et des contenus de Mathématiques. */
trait CreeDuContenu
{
    protected User $eleve;

    protected Programme $maths3e;

    protected function preparerEleve(): void
    {
        $this->withHeader('Referer', 'http://localhost:4200');
        $this->seed(StructureSeeder::class);

        $niveau = Niveau::where('code', '3e')->value('id');
        $this->maths3e = Programme::create([
            'matiere_id' => Matiere::create(['libelle' => 'Mathématiques'])->id,
            'niveau_id' => $niveau,
        ]);

        $this->eleve = User::factory()->create();
        Parcours::forceCreate(['user_id' => $this->eleve->id, 'niveau_id' => $niveau]);
        $this->actingAs($this->eleve);
    }

    protected function chapitre(string $titre = 'Équations', int $ordre = 1, ?Programme $programme = null): Chapitre
    {
        return Chapitre::create([
            'programme_id' => ($programme ?? $this->maths3e)->id,
            'titre' => $titre,
            'ordre' => $ordre,
        ]);
    }

    protected function lecon(Chapitre $chapitre, int $ordre = 1, array $autres = []): Lecon
    {
        return Lecon::create([
            'chapitre_id' => $chapitre->id,
            'titre' => "Leçon {$ordre}",
            'ordre' => $ordre,
            'contenu' => 'Texte avec une formule $x^2$.',
            'statut' => 'demonstration',
            'publie' => true,
            ...$autres,
        ]);
    }

    /** Exercice publié de 2 questions ; la bonne réponse est toujours le choix 2. */
    protected function exercice(Chapitre $chapitre, int $ordre = 1, array $autres = []): Exercice
    {
        $exercice = Exercice::create([
            'chapitre_id' => $chapitre->id,
            'titre' => "Quiz {$ordre}",
            'ordre' => $ordre,
            'statut' => 'demonstration',
            'publie' => true,
            ...$autres,
        ]);

        foreach ([1, 2] as $numero) {
            Question::create([
                'exercice_id' => $exercice->id,
                'ordre' => $numero,
                'enonce' => "Question {$numero}",
                'choix' => ['Faux', 'Vrai', 'Autre'],
                'bonne_reponse' => 2,
                'explication' => 'Parce que.',
            ]);
        }

        return $exercice;
    }

    /** Envoie des réponses : $bonnes questions justes sur 2. */
    protected function repondre(Exercice $exercice, int $bonnes)
    {
        $reponses = $exercice->questions->values()
            ->mapWithKeys(fn (Question $q, int $i) => [$q->id => $i < $bonnes ? 2 : 1]);

        return $this->postJson("/api/exercices/{$exercice->id}/tentatives", ['reponses' => $reponses]);
    }

    protected function rendrePremium(User $utilisateur, string $debut = '-1 day', string $fin = '+30 days'): void
    {
        Abonnement::create([
            'user_id' => $utilisateur->id,
            'formule' => 'mensuelle',
            'debut' => now()->modify($debut)->toDateString(),
            'fin' => now()->modify($fin)->toDateString(),
        ]);
    }
}
