<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Unités d'enseignement (UE) du supérieur : elles regroupent les modules (EC) d'un semestre.
 * Ex. « UE1 – Mathématiques fondamentales (12 crédits) » = Algèbre + Analyse.
 *
 * Facultatives : un module sans UE reste affiché normalement. Collège et lycée n'en ont pas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('unites_enseignement', function (Blueprint $table) {
            $table->id();
            $table->foreignId('niveau_id')->constrained('niveaux')->restrictOnDelete();
            // Vide = UE commune (contenus généraux, tous établissements).
            $table->foreignId('filiere_id')->nullable()->constrained('filieres')->restrictOnDelete();
            $table->unsignedTinyInteger('semestre');
            $table->string('code', 30)->nullable(); // ex. UE1, INF111
            $table->string('libelle', 150);
            $table->unsignedTinyInteger('credits')->nullable();
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->timestamps();
        });

        Schema::table('programmes', function (Blueprint $table) {
            // Supprimer une UE détache ses modules sans les supprimer.
            $table->foreignId('unite_enseignement_id')->nullable()->after('filiere_id')
                ->constrained('unites_enseignement')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('programmes', function (Blueprint $table) {
            $table->dropConstrainedForeignId('unite_enseignement_id');
        });
        Schema::dropIfExists('unites_enseignement');
    }
};
