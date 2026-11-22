<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('prenom', 100);
            $table->string('nom', 100);
            // Format international : +221 suivi de 9 chiffres (ex. +221771234567).
            $table->string('telephone', 20)->unique();
            $table->string('password');
            // 'apprenant' par défaut ; 'admin' pour l'administrateur de la plateforme.
            $table->string('role', 20)->default('apprenant');
            $table->boolean('est_mineur');
            // Renseignés uniquement pour un apprenant mineur.
            $table->string('telephone_parent', 20)->nullable();
            $table->dateTime('accord_parental_at')->nullable();
            $table->dateTime('cgu_acceptees_at');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
    }
};
