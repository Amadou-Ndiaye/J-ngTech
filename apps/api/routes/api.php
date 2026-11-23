<?php

use App\Http\Controllers\Admin\AbonnementController;
use App\Http\Controllers\Admin\ChapitreController;
use App\Http\Controllers\Admin\CompetenceController;
use App\Http\Controllers\Admin\CycleController;
use App\Http\Controllers\Admin\DocumentAdminController;
use App\Http\Controllers\Admin\EtablissementController;
use App\Http\Controllers\Admin\ExerciceAdminController;
use App\Http\Controllers\Admin\FiliereController;
use App\Http\Controllers\Admin\ImageAdminController;
use App\Http\Controllers\Admin\LeconAdminController;
use App\Http\Controllers\Admin\MatiereController;
use App\Http\Controllers\Admin\NiveauController;
use App\Http\Controllers\Admin\ProgrammeController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\QuestionFrequenteAdminController;
use App\Http\Controllers\Admin\ReglageController;
use App\Http\Controllers\Admin\SerieController;
use App\Http\Controllers\Admin\StatistiquesController;
use App\Http\Controllers\Admin\SujetAdminController;
use App\Http\Controllers\Admin\TemoignageAdminController;
use App\Http\Controllers\Admin\UniteEnseignementController;
use App\Http\Controllers\Admin\UtilisateurController;
use App\Http\Controllers\Auth\InscriptionController;
use App\Http\Controllers\Auth\SessionController;
use App\Http\Controllers\CatalogueController;
use App\Http\Controllers\CatalogueCoursController;
use App\Http\Controllers\ChiffresController;
use App\Http\Controllers\CompteController;
use App\Http\Controllers\CoursController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\ExerciceController;
use App\Http\Controllers\FicheCoursController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\ImageController;
use App\Http\Controllers\LeconController;
use App\Http\Controllers\MatiereController as MatiereApprenantController;
use App\Http\Controllers\MesStatistiquesController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ParcoursController;
use App\Http\Controllers\QuestionsFrequentesController;
use App\Http\Controllers\SujetController;
use App\Http\Controllers\TemoignagesController;
use App\Http\Middleware\EstAdmin;
use App\Http\Middleware\SeulementVisiteur;
use Illuminate\Support\Facades\Route;

// Toutes les routes de ce fichier sont automatiquement préfixées par /api.

Route::get('/health', HealthController::class)->name('health');
Route::get('/chiffres', ChiffresController::class)->name('chiffres');
Route::get('/questions-frequentes', QuestionsFrequentesController::class)->name('questions-frequentes');
Route::get('/temoignages', TemoignagesController::class)->name('temoignages');
Route::get('/cours', CoursController::class)->name('cours');
Route::get('/cours/catalogue', CatalogueCoursController::class)->name('cours.catalogue');
Route::get('/cours/{programme}', FicheCoursController::class)
    ->whereNumber('programme')
    ->name('cours.fiche');

// Réservées aux visiteurs non connectés.
Route::middleware(SeulementVisiteur::class)->group(function () {
    Route::post('/inscription', InscriptionController::class)
        ->middleware('throttle:inscription')
        ->name('inscription');

    Route::post('/connexion', [SessionController::class, 'store'])
        ->middleware('throttle:connexion')
        ->name('connexion');
});

// Réservées à l'apprenant connecté.
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/deconnexion', [SessionController::class, 'destroy'])->name('deconnexion');

    Route::get('/moi', [CompteController::class, 'show'])->name('moi');
    Route::put('/moi', [CompteController::class, 'update'])->name('moi.modifier');
    Route::put('/moi/mot-de-passe', [CompteController::class, 'changerMotDePasse'])
        ->middleware('throttle:6,1')->name('moi.mot-de-passe');
    Route::delete('/moi', [CompteController::class, 'destroy'])->name('moi.supprimer');

    Route::get('/referentiel', [ParcoursController::class, 'referentiel'])->name('referentiel');
    Route::get('/moi/notifications', [NotificationController::class, 'index'])->name('notifications');
    Route::post('/moi/notifications/tout-lire', [NotificationController::class, 'toutLire'])
        ->name('notifications.tout-lire');
    Route::post('/moi/notifications/{id}/lue', [NotificationController::class, 'lire'])
        ->whereUuid('id')
        ->name('notifications.lue');

    Route::get('/moi/parcours', [ParcoursController::class, 'show'])->name('parcours');
    Route::put('/moi/parcours', [ParcoursController::class, 'update'])->name('parcours.modifier');
    Route::get('/moi/parcours/historique', [ParcoursController::class, 'historique'])->name('parcours.historique');
    Route::delete('/moi/parcours/historique/{id}', [ParcoursController::class, 'retirerDeLHistorique'])
        ->whereNumber('id')
        ->name('parcours.historique.retirer');
    Route::get('/catalogue', CatalogueController::class)->name('catalogue');
    Route::get('/moi/statistiques', MesStatistiquesController::class)->name('statistiques.moi');

    Route::get('/matieres/{programme}', [MatiereApprenantController::class, 'show'])->name('matiere');
    Route::get('/lecons/{lecon}', [LeconController::class, 'show'])->name('lecon');
    Route::post('/lecons/{lecon}/terminee', [LeconController::class, 'terminer'])->name('lecon.terminee');
    Route::get('/documents/{document}', DocumentController::class)->name('document');
    Route::get('/images/{image}', ImageController::class)->name('image');
    Route::get('/sujets/{sujet}', [SujetController::class, 'show'])->name('sujet');
    Route::get('/sujets/{sujet}/pdf/{piece}', [SujetController::class, 'pdf'])->name('sujet.pdf');
    Route::get('/exercices/{exercice}', [ExerciceController::class, 'show'])->name('exercice');
    Route::post('/exercices/{exercice}/tentatives', [ExerciceController::class, 'repondre'])
        ->middleware('throttle:60,1')
        ->name('exercice.repondre');
});

// Administration : réservée à l'administrateur de la plateforme.
Route::middleware(['auth:sanctum', EstAdmin::class])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/cycles', [CycleController::class, 'index'])->name('cycles.index');

        Route::apiResource('niveaux', NiveauController::class)
            ->parameters(['niveaux' => 'niveau'])->except('show');
        Route::apiResource('series', SerieController::class)
            ->parameters(['series' => 'serie'])->except('show');
        Route::apiResource('etablissements', EtablissementController::class)->except('show');
        Route::apiResource('filieres', FiliereController::class)->except('show');
        Route::apiResource('matieres', MatiereController::class)->except('show');
        Route::apiResource('programmes', ProgrammeController::class)->except('show');

        // Contenus (étapes 4 et 5).
        Route::apiResource('chapitres', ChapitreController::class)->parameters(['chapitres' => 'id'])->except('show');
        Route::apiResource('lecons', LeconAdminController::class)->parameters(['lecons' => 'id'])->except('show');
        // Documents PDF : envoi en multipart, donc POST (avec _method=PUT pour une modification).
        Route::apiResource('documents', DocumentAdminController::class)->parameters(['documents' => 'id'])->except('show');
        Route::apiResource('images', ImageAdminController::class)->parameters(['images' => 'id'])->except('show');
        Route::apiResource('exercices', ExerciceAdminController::class)->parameters(['exercices' => 'id'])->except('show');
        Route::apiResource('questions', QuestionController::class)->parameters(['questions' => 'id'])->except('show');

        // Utilisateurs, Premium, réglages et statistiques (étapes 6 et 7).
        Route::apiResource('utilisateurs', UtilisateurController::class)->only(['index', 'update']);
        Route::apiResource('abonnements', AbonnementController::class)->parameters(['abonnements' => 'id'])->except('show');
        Route::apiResource('questions-frequentes', QuestionFrequenteAdminController::class)
            ->parameters(['questions-frequentes' => 'id'])->except('show');
        Route::apiResource('competences', CompetenceController::class)
            ->parameters(['competences' => 'id'])->except('show');
        Route::apiResource('sujets', SujetAdminController::class)
            ->parameters(['sujets' => 'id'])->except('show');
        Route::apiResource('unites-enseignement', UniteEnseignementController::class)
            ->parameters(['unites-enseignement' => 'id'])->except('show');
        Route::apiResource('temoignages', TemoignageAdminController::class)
            ->parameters(['temoignages' => 'id'])->except('show');
        Route::apiResource('reglages', ReglageController::class)->parameters(['reglages' => 'id'])->only(['index', 'update']);
        Route::get('/statistiques', StatistiquesController::class)->name('statistiques');
    });
