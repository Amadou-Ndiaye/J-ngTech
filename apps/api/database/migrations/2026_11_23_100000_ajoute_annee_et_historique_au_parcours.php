<?php

use App\Support\AnneeScolaire;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Profil académique (prompt master, section 6) :
 * - parcours.annee_scolaire : année scolaire ou académique, ex. « 2026-2027 » ;
 * - parcours_historique : les parcours précédents de l'apprenant (passage de 3e en Seconde,
 *   de L1 en L2…). Le résumé lisible est enregistré tel quel : l'historique reste juste même
 *   si un niveau ou une filière est renommé ou supprimé plus tard.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('parcours', function (Blueprint $table) {
            $table->string('annee_scolaire', 9)->nullable()->after('semestre');
        });
        DB::table('parcours')->update(['annee_scolaire' => AnneeScolaire::courante()]);

        Schema::create('parcours_historique', function (Blueprint $table) {
            $table->id();
            // Supprimer le compte supprime aussi son historique.
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('niveau_id')->nullable()->constrained('niveaux')->nullOnDelete();
            $table->foreignId('serie_id')->nullable()->constrained('series')->nullOnDelete();
            $table->foreignId('filiere_id')->nullable()->constrained('filieres')->nullOnDelete();
            $table->unsignedTinyInteger('semestre')->nullable();
            $table->string('annee_scolaire', 9)->nullable();
            // Ex. « Terminale · Série S1 · 2025-2026 ».
            $table->string('resume', 255);
            $table->date('du');
            $table->date('au');
            $table->timestamps();
            $table->index(['user_id', 'au']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parcours_historique');
        Schema::table('parcours', function (Blueprint $table) {
            $table->dropColumn('annee_scolaire');
        });
    }
};
