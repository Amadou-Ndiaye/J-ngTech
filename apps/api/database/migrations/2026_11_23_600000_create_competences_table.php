<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Cahier des charges, sections 4.A à 4.C : compétences et objectifs d'apprentissage.
 *
 * - Compétences : rattachées à une matière du programme (matière × niveau), avec un code
 *   facultatif (« C1 ») et la source de référence (programme officiel, référentiel…).
 * - Objectifs d'apprentissage : propres à chaque chapitre, un par ligne.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('competences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('programme_id')->constrained('programmes')->cascadeOnDelete();
            $table->string('code', 20)->nullable();
            $table->string('libelle', 300);
            $table->string('source')->nullable();
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->timestamps();
        });

        Schema::table('chapitres', function (Blueprint $table) {
            $table->text('objectifs')->nullable()->after('resume');
        });
    }

    public function down(): void
    {
        Schema::table('chapitres', function (Blueprint $table) {
            $table->dropColumn('objectifs');
        });
        Schema::dropIfExists('competences');
    }
};
