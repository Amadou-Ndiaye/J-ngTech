<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Profil académique du supérieur (prompt master, section 6) :
 * - niveaux.diplome : le diplôme préparé (Licence, Master, BTS…), vide hors du supérieur ;
 * - etablissements.categorie : université, école supérieure ou institut de formation
 *   (« type » reste public / privé).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('niveaux', function (Blueprint $table) {
            $table->string('diplome', 60)->nullable()->after('libelle');
        });
        DB::table('niveaux')->whereIn('code', ['l1', 'l2', 'l3'])->update(['diplome' => 'Licence']);
        DB::table('niveaux')->whereIn('code', ['m1', 'm2'])->update(['diplome' => 'Master']);

        Schema::table('etablissements', function (Blueprint $table) {
            $table->string('categorie', 20)->default('universite')->after('sigle');
        });
    }

    public function down(): void
    {
        Schema::table('etablissements', function (Blueprint $table) {
            $table->dropColumn('categorie');
        });
        Schema::table('niveaux', function (Blueprint $table) {
            $table->dropColumn('diplome');
        });
    }
};
