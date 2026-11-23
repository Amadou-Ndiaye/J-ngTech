<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Sujets d'entraînement aux examens (cahier des charges, section 7.B) :
 * BFEM (collège), baccalauréat (lycée), examens semestriels (supérieur). Réservés au Premium.
 *
 * Énoncé et corrigé : en texte (formules KaTeX) et/ou en PDF (ex. sujet scanné).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sujets', function (Blueprint $table) {
            $table->id();
            // Supprimer une matière du programme qui a des sujets est refusé (fichiers à retirer d'abord).
            $table->foreignId('programme_id')->constrained('programmes')->restrictOnDelete();
            $table->string('titre', 200);
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->unsignedSmallInteger('duree_minutes')->nullable();
            $table->longText('enonce')->nullable();
            $table->longText('corrige')->nullable();
            $table->string('enonce_pdf')->nullable();
            $table->unsignedInteger('enonce_pdf_taille')->nullable();
            $table->string('corrige_pdf')->nullable();
            $table->unsignedInteger('corrige_pdf_taille')->nullable();
            $table->string('statut', 20)->default('demonstration');
            $table->string('source')->nullable();
            $table->boolean('publie')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sujets');
    }
};
