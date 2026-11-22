<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Vidéo YouTube et documents PDF d'une leçon.
 * Ils suivent la même règle d'accès (gratuit / Premium) que la leçon.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lecons', function (Blueprint $table) {
            $table->string('video_url')->nullable()->after('contenu');
        });

        // Fichiers PDF (fiche, sujet, corrigé…) rangés dans storage/app/private/documents.
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            // « restrict » : on ne supprime pas une leçon qui a encore des PDF (pas de fichier orphelin).
            $table->foreignId('lecon_id')->constrained('lecons')->restrictOnDelete();
            $table->string('titre', 200);
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->string('chemin');
            $table->unsignedInteger('taille');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
        Schema::table('lecons', function (Blueprint $table) {
            $table->dropColumn('video_url');
        });
    }
};
