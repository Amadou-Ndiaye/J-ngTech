<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Questions fréquentes de la page publique, modifiables depuis l'administration.
 * Les réponses de départ décrivent uniquement ce que la plateforme fait réellement.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('questions_frequentes', function (Blueprint $table) {
            $table->id();
            $table->string('question', 255);
            $table->text('reponse');
            $table->unsignedSmallInteger('ordre')->default(1);
            $table->boolean('publie')->default(true);
            $table->timestamps();
        });

        $questions = [
            ['Qu’est-ce que JàngTech ?', 'Une plateforme pour apprendre et réviser, du collège à l’université. Selon votre parcours, vous trouvez vos matières, des leçons (texte, vidéos, PDF) et des quiz corrigés automatiquement.'],
            ['Comment créer mon compte ?', 'Cliquez sur « Créer un compte » et indiquez votre numéro de téléphone, votre prénom, votre nom et un mot de passe. Choisissez ensuite votre parcours : votre niveau, votre série au lycée ou votre filière à l’université. Vos cours s’affichent aussitôt.'],
            ['Je suis mineur : puis-je m’inscrire ?', 'Oui. À l’inscription, indiquez le numéro de téléphone d’un parent ou tuteur et confirmez qu’il est d’accord.'],
            ['J’ai oublié mon mot de passe. Que faire ?', 'Écrivez-nous sur WhatsApp depuis le numéro de votre compte. Après vérification, nous vous donnons un nouveau mot de passe.'],
            ['Comment changer de niveau, de série ou de filière ?', 'Dans « Mes cours », cliquez sur « Modifier mon parcours ». Vos matières s’adaptent à votre nouveau choix.'],
            ['Le site consomme-t-il beaucoup de données mobiles ?', 'Les pages sont légères. Une vidéo ne se charge que si vous appuyez sur « Regarder la vidéo » : préférez le Wi-Fi pour les vidéos. Les PDF peuvent être téléchargés pour réviser sans connexion.'],
            ['Quelle différence entre Gratuit et Premium ?', 'La version gratuite ouvre les premières leçons et une partie des exercices de chaque chapitre. Le Premium ouvre tout, avec le corrigé détaillé de chaque question. Le détail est sur la page « Gratuit et Premium ».'],
            ['Les contenus sont-ils vérifiés ?', 'Chaque leçon et chaque exercice indique son statut : « démonstration » (pas encore vérifié), « en relecture » (en cours de vérification par un enseignant) ou « validé » (vérifié, avec sa source).'],
            ['Que faites-vous de mes données ?', 'Nous gardons le minimum : téléphone, prénom, nom, mineur ou majeur, parcours, résultats et abonnement. Vos données ne sont jamais revendues. Le détail est dans la Politique de confidentialité.'],
            ['Comment supprimer mon compte ?', 'Dans « Mon compte », cliquez sur « Supprimer mon compte » et confirmez avec votre mot de passe. Vos données personnelles sont alors effacées.'],
        ];

        DB::table('questions_frequentes')->insert(array_map(fn (array $q, int $i) => [
            'question' => $q[0],
            'reponse' => $q[1],
            'ordre' => $i + 1,
            'publie' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ], $questions, array_keys($questions)));
    }

    public function down(): void
    {
        Schema::dropIfExists('questions_frequentes');
    }
};
