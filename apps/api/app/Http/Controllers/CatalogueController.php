<?php

namespace App\Http\Controllers;

use App\Http\Resources\ParcoursResource;
use App\Models\Chapitre;
use App\Models\Lecon;
use App\Models\Programme;
use App\Services\AccesContenu;
use App\Services\ProchaineLecon;
use App\Services\Progression;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Catalogue de l'apprenant : les matières de son parcours. */
class CatalogueController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $parcours = $request->user()->parcours;

        if ($parcours === null) {
            return response()->json(['message' => 'Définissez d\'abord votre parcours.'], 409);
        }

        $utilisateur = $request->user();
        $progression = new Progression($utilisateur);
        $acces = new AccesContenu($utilisateur);
        $terminees = $utilisateur->lectures()->whereNotNull('terminee_at')->pluck('lecon_id');
        // Dernière consultation de chaque leçon ouverte par l'élève.
        $consultations = $utilisateur->lectures()->pluck('updated_at', 'lecon_id');
        $prochaine = new ProchaineLecon($utilisateur, $acces);

        $programmes = $parcours->programmes()
            ->with(['matiere', 'serie', 'chapitres', 'uniteEnseignement'])
            ->join('matieres', 'matieres.id', '=', 'programmes.matiere_id')
            ->orderBy('matieres.libelle')
            ->select('programmes.*')
            ->get();

        $matieres = $programmes
            ->map(function (Programme $ligne) use ($progression, $acces, $terminees, $consultations, $prochaine) {
                $score = $progression->scoreMatiere($ligne);
                $lecons = $ligne->chapitres->flatMap(fn (Chapitre $chapitre) => $acces->lecons($chapitre));
                $derniereConsultation = $lecons
                    ->map(fn (Lecon $l) => $consultations->get($l->id))
                    ->filter()
                    ->max();
                $suite = $prochaine->pour(collect([$ligne]));
                $plusRecente = $lecons->max('created_at');

                return [
                    'id' => $ligne->id,
                    'matiere_id' => $ligne->matiere_id,
                    'libelle' => $ligne->matiere->libelle,
                    'credits' => $ligne->credits,
                    // Supérieur : l'UE qui regroupe ce module, ou null.
                    'ue' => $ligne->uniteEnseignement?->resume(),
                    // Lycée : matière propre à sa série. Supérieur : matière de sa filière.
                    // Sinon : commune à toutes les séries / contenu général de la discipline.
                    'serie' => $ligne->serie?->code,
                    'specifique_filiere' => $ligne->filiere_id !== null,
                    'nombre_chapitres' => $ligne->chapitres->count(),
                    // Avancement : leçons publiées, terminées, et réservées au Premium (fermées).
                    'nombre_lecons' => $lecons->count(),
                    'lecons_terminees' => $lecons->filter(fn (Lecon $l) => $terminees->contains($l->id))->count(),
                    'lecons_premium' => $lecons->reject(fn (Lecon $l) => $l->getAttribute('ouverte'))->count(),
                    // Ressources de la matière (leçons publiées).
                    'nombre_videos' => $lecons->whereNotNull('video_url')->count(),
                    'nombre_documents' => $lecons->sum('documents_count'),
                    'score' => $score,
                    'maitrise' => $progression->maitrise($score),
                    // Bouton de la carte : « Commencer » (rien ouvert) ou « Continuer le cours ».
                    'suite' => $suite ? ['type' => $suite['type'], 'lecon_id' => $suite['lecon_id'], 'titre' => $suite['titre']] : null,
                    'derniere_consultation' => $derniereConsultation?->toIso8601String(),
                    // « Nouveau » : une leçon publiée ces 30 derniers jours.
                    'nouveau' => $plusRecente !== null && $plusRecente->greaterThan(now()->subDays(30)),
                ];
            });

        return response()->json([
            'data' => [
                'parcours' => new ParcoursResource($parcours),
                'prochaine_lecon' => (new ProchaineLecon($utilisateur, $acces))->pour($programmes),
                'matieres' => $matieres->values(),
                'recommandations' => $progression->recommandations(),
            ],
        ]);
    }
}
