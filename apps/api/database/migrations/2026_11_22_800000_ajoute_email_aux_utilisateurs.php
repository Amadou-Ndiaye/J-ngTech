<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Inscription par téléphone OU par e-mail (au choix de l'apprenant) :
 * le téléphone devient facultatif et l'e-mail est ajouté. Au moins l'un des deux
 * est exigé par la validation de l'inscription.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('telephone', 20)->nullable()->change();
            // Toujours enregistré en minuscules (voir InscriptionRequest).
            $table->string('email', 191)->nullable()->unique()->after('telephone');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['email']);
            $table->dropColumn('email');
            $table->string('telephone', 20)->nullable(false)->change();
        });
    }
};
