<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Étapes 4 et 5 : contenus (chapitres, leçons) et exercices (quiz à choix multiples),
 * plus les réglages modifiables par l'administrateur sans toucher au code.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reglages', function (Blueprint $table) {
            $table->id();
            $table->string('cle', 60)->unique();
            $table->string('libelle');
            $table->unsignedSmallInteger('valeur');
            $table->timestamps();
        });

        DB::table('reglages')->insert(array_map(fn (array $r) => [...$r, 'created_at' => now(), 'updated_at' => now()], [
            ['cle' => 'seuil_a_revoir', 'libelle' => 'Maîtrise : en dessous de ce score (%), le chapitre est « À revoir »', 'valeur' => 50],
            ['cle' => 'seuil_maitrise', 'libelle' => 'Maîtrise : à partir de ce score (%), le chapitre est « Maîtrisé »', 'valeur' => 80],
            ['cle' => 'lecons_gratuites_par_chapitre', 'libelle' => 'Version gratuite : nombre de leçons ouvertes par chapitre', 'valeur' => 2],
            ['cle' => 'exercices_gratuits_par_chapitre', 'libelle' => 'Version gratuite : nombre d\'exercices ouverts par chapitre', 'valeur' => 1],
        ]));

        // Un chapitre appartient à une ligne de programme (une matière à un niveau…).
        Schema::create('chapitres', function (Blueprint $table) {
            $table->id();
            $table->foreignId('programme_id')->constrained('programmes')->restrictOnDelete();
            $table->string('titre', 200);
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->text('resume')->nullable();
            $table->timestamps();
        });

        Schema::create('lecons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chapitre_id')->constrained('chapitres')->restrictOnDelete();
            $table->string('titre', 200);
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->longText('contenu');
            // demonstration / relecture / valide. « valide » exige une source.
            $table->string('statut', 20)->default('demonstration');
            $table->string('source')->nullable();
            $table->boolean('premium')->default(false);
            $table->boolean('publie')->default(false);
            $table->timestamps();
        });

        // Leçons ouvertes par un apprenant (pour « Reprendre une leçon non terminée »).
        Schema::create('lectures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('lecon_id')->constrained('lecons')->cascadeOnDelete();
            $table->dateTime('terminee_at')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'lecon_id']);
        });

        Schema::create('exercices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('chapitre_id')->constrained('chapitres')->restrictOnDelete();
            $table->string('titre', 200);
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->string('statut', 20)->default('demonstration');
            $table->string('source')->nullable();
            $table->boolean('premium')->default(false);
            $table->boolean('publie')->default(false);
            $table->timestamps();
        });

        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('exercice_id')->constrained('exercices')->cascadeOnDelete();
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->text('enonce');
            $table->json('choix');
            // Numéro du bon choix, à partir de 1.
            $table->unsignedTinyInteger('bonne_reponse');
            $table->text('explication')->nullable();
            $table->timestamps();
        });

        Schema::create('tentatives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('exercice_id')->constrained('exercices')->cascadeOnDelete();
            $table->unsignedTinyInteger('score');
            $table->unsignedSmallInteger('bonnes');
            $table->unsignedSmallInteger('total');
            $table->json('reponses');
            $table->timestamps();
            $table->index(['user_id', 'exercice_id']);
        });

        // Étape 7 : Premium activé à la main par l'administrateur, avec des dates.
        Schema::create('abonnements', function (Blueprint $table) {
            $table->id();
            // Conservé (sans lien) si le compte est supprimé : obligations comptables à vérifier.
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('formule', 20);
            $table->date('debut');
            $table->date('fin');
            $table->string('note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['abonnements', 'tentatives', 'questions', 'exercices', 'lectures', 'lecons', 'chapitres', 'reglages'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
