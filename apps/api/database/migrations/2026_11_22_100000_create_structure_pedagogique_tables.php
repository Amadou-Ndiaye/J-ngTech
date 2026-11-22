<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Structure pédagogique de JàngTech (voir specs/cahier-des-charges.md, section 4).
 *
 * cycle → niveau ; série (lycée) ; établissement → filière (supérieur) ;
 * matière ; programme = « quelle matière est enseignée où ».
 *
 * Les clés étrangères sont en « restrict » : impossible de supprimer un élément
 * encore utilisé (ex. un niveau rattaché à des lignes de programme).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cycles', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique(); // moyen, secondaire, superieur
            $table->string('libelle', 100);
            $table->unsignedTinyInteger('ordre');
            $table->timestamps();
        });

        Schema::create('niveaux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cycle_id')->constrained('cycles')->restrictOnDelete();
            $table->string('code', 30)->unique(); // ex. 3e, terminale, l1
            $table->string('libelle', 100);
            $table->unsignedTinyInteger('ordre');
            $table->timestamps();
        });

        Schema::create('series', function (Blueprint $table) {
            $table->id();
            $table->string('code', 30)->unique();
            $table->string('libelle', 150);
            $table->timestamps();
        });

        Schema::create('etablissements', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 200)->unique();
            $table->string('sigle', 30)->nullable();
            $table->string('type', 10); // public ou prive
            $table->string('ville', 100)->nullable();
            $table->timestamps();
        });

        Schema::create('filieres', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained('etablissements')->restrictOnDelete();
            $table->string('domaine', 150)->nullable();
            $table->string('mention', 150)->nullable();
            $table->string('libelle', 200);
            $table->timestamps();

            $table->unique(['etablissement_id', 'libelle']);
        });

        Schema::create('matieres', function (Blueprint $table) {
            $table->id();
            $table->string('libelle', 150)->unique();
            $table->timestamps();
        });

        Schema::create('programmes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('matiere_id')->constrained('matieres')->restrictOnDelete();
            $table->foreignId('niveau_id')->constrained('niveaux')->restrictOnDelete();
            // Lycée uniquement (null = commune à toutes les séries).
            $table->foreignId('serie_id')->nullable()->constrained('series')->restrictOnDelete();
            // Supérieur uniquement.
            $table->foreignId('filiere_id')->nullable()->constrained('filieres')->restrictOnDelete();
            $table->unsignedTinyInteger('semestre')->nullable();
            $table->unsignedTinyInteger('credits')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('programmes');
        Schema::dropIfExists('matieres');
        Schema::dropIfExists('filieres');
        Schema::dropIfExists('etablissements');
        Schema::dropIfExists('series');
        Schema::dropIfExists('niveaux');
        Schema::dropIfExists('cycles');
    }
};
