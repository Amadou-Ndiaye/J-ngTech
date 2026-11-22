<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Étape 3 : parcours de l'apprenant.
 *
 * - niveaux.premier_semestre : dans le supérieur, chaque niveau couvre 2 semestres
 *   (numérotation LMD : L1 = S1-S2, L2 = S3-S4… M2 = S9-S10).
 * - parcours : le parcours actuel de chaque apprenant (un seul par apprenant).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('niveaux', function (Blueprint $table) {
            $table->unsignedTinyInteger('premier_semestre')->nullable()->after('ordre');
        });

        Schema::create('parcours', function (Blueprint $table) {
            $table->id();
            // Supprimer le compte supprime aussi son parcours.
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('niveau_id')->constrained('niveaux')->restrictOnDelete();
            $table->foreignId('serie_id')->nullable()->constrained('series')->restrictOnDelete();
            // Filière vide dans le supérieur = « établissement ou filière absent de la liste ».
            $table->foreignId('filiere_id')->nullable()->constrained('filieres')->restrictOnDelete();
            $table->unsignedTinyInteger('semestre')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parcours');

        Schema::table('niveaux', function (Blueprint $table) {
            $table->dropColumn('premier_semestre');
        });
    }
};
