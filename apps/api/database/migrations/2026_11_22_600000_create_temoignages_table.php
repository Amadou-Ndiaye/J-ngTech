<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Témoignages d'élèves affichés sur l'accueil.
 * Un témoignage n'est publié qu'avec l'accord écrit de la personne
 * (et celui d'un parent ou tuteur pour un mineur). Aucun témoignage n'est créé d'office.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('temoignages', function (Blueprint $table) {
            $table->id();
            $table->string('prenom', 40);
            $table->string('classe', 60);
            $table->string('texte', 500);
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->boolean('est_mineur')->default(false);
            $table->boolean('accord_personne')->default(false);
            $table->boolean('accord_parental')->default(false);
            $table->boolean('publie')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('temoignages');
    }
};
