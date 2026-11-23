<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Schémas et images légers des leçons (cahier des charges, 10.C).
 * Fichiers rangés dans storage/app/private/images, servis avec les mêmes règles d'accès que la leçon.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('images', function (Blueprint $table) {
            $table->id();
            // « restrict » : on ne supprime pas une leçon qui a encore des images (pas de fichier orphelin).
            $table->foreignId('lecon_id')->constrained('lecons')->restrictOnDelete();
            // Texte lu par les lecteurs d'écran à la place de l'image.
            $table->string('description', 300);
            $table->string('legende', 200)->nullable();
            $table->string('chemin');
            $table->string('type', 30);
            $table->unsignedSmallInteger('largeur');
            $table->unsignedSmallInteger('hauteur');
            $table->unsignedInteger('taille');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('images');
    }
};
