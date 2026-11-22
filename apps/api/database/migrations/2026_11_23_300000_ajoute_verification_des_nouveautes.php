<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Date jusqu'à laquelle les nouvelles leçons ont déjà été signalées à l'apprenant.
 * Enregistrée sur le compte : effacer de vieilles notifications (après 90 jours)
 * ne doit pas faire réapparaître d'anciennes leçons comme « nouvelles ».
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('nouveautes_verifiees_at')->nullable()->after('cgu_acceptees_at');
        });

        // Comptes existants : on reprend la dernière notification « nouvelles leçons ».
        $dernieres = DB::table('notifications')
            ->where('notifiable_type', 'App\\Models\\User')
            ->where('data', 'like', '%"genre":"nouvelles_lecons"%')
            ->groupBy('notifiable_id')
            ->selectRaw('notifiable_id, max(created_at) as derniere')
            ->pluck('derniere', 'notifiable_id');

        foreach ($dernieres as $id => $date) {
            DB::table('users')->where('id', $id)->update(['nouveautes_verifiees_at' => $date]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('nouveautes_verifiees_at');
        });
    }
};
