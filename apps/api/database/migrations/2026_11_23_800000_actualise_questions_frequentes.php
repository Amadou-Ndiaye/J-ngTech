<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Met à jour trois réponses de départ des questions fréquentes :
 * inscription possible par e-mail (22/11/2026) et prix du Premium affichés (23/11/2026).
 * Une réponse déjà modifiée dans l'administration n'est pas touchée.
 */
return new class extends Migration
{
    /** question => [ancienne réponse, nouvelle réponse] */
    private const REPONSES = [
        'Comment créer mon compte ?' => [
            'Cliquez sur « Créer un compte » et indiquez votre numéro de téléphone, votre prénom, votre nom et un mot de passe. Choisissez ensuite votre parcours : votre niveau, votre série au lycée ou votre filière à l’université. Vos cours s’affichent aussitôt.',
            'Cliquez sur « Créer un compte » et indiquez votre prénom, votre nom, votre numéro de téléphone ou votre adresse e-mail, et un mot de passe. Choisissez ensuite votre parcours : votre niveau, votre série au lycée ou votre filière à l’université. Vos cours s’affichent aussitôt.',
        ],
        'Quelle différence entre Gratuit et Premium ?' => [
            'La version gratuite ouvre les premières leçons et une partie des exercices de chaque chapitre. Le Premium ouvre tout, avec le corrigé détaillé de chaque question. Le détail est sur la page « Gratuit et Premium ».',
            'La version gratuite ouvre les premières leçons et une partie des exercices de chaque chapitre. Le Premium ouvre tout, avec le corrigé détaillé de chaque question. Le détail et les prix sont sur la page « Gratuit et Premium ».',
        ],
        'Que faites-vous de mes données ?' => [
            'Nous gardons le minimum : téléphone, prénom, nom, mineur ou majeur, parcours, résultats et abonnement. Vos données ne sont jamais revendues. Le détail est dans la Politique de confidentialité.',
            'Nous gardons le minimum : téléphone ou adresse e-mail, prénom, nom, mineur ou majeur, parcours, résultats et abonnement. Vos données ne sont jamais revendues. Le détail est dans la Politique de confidentialité.',
        ],
    ];

    public function up(): void
    {
        foreach (self::REPONSES as $question => [$ancienne, $nouvelle]) {
            DB::table('questions_frequentes')
                ->where('question', $question)
                ->where('reponse', $ancienne)
                ->update(['reponse' => $nouvelle, 'updated_at' => now()]);
        }
    }

    public function down(): void
    {
        foreach (self::REPONSES as $question => [$ancienne, $nouvelle]) {
            DB::table('questions_frequentes')
                ->where('question', $question)
                ->where('reponse', $nouvelle)
                ->update(['reponse' => $ancienne, 'updated_at' => now()]);
        }
    }
};
