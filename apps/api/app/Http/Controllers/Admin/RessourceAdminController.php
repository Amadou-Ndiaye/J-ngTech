<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

/**
 * Base des pages d'administration « liste + formulaire ».
 * Chaque contrôleur ne décrit que ce qui lui est propre : modèle, règles, présentation.
 *
 * @template TModele of Model
 */
abstract class RessourceAdminController extends Controller
{
    /** @return class-string<TModele> */
    abstract protected function modele(): string;

    /**
     * @param  TModele|null  $element  null à la création
     * @return array<string, mixed>
     */
    abstract protected function regles(Request $request, ?Model $element): array;

    /**
     * @param  TModele  $element
     * @return array<string, mixed>
     */
    abstract protected function presenter(Model $element): array;

    /** @return Collection<int, TModele> */
    abstract protected function liste(): Collection;

    /** @return array<string, string> */
    protected function messages(): array
    {
        return [];
    }

    /** Transforme les données reçues avant validation (ex. une liste saisie ligne par ligne). */
    protected function preparer(Request $request): void {}

    /**
     * Vérifications qui dépendent de plusieurs champs. Lever une ValidationException si besoin.
     *
     * @param  array<string, mixed>  $donnees
     */
    protected function verifier(array $donnees, ?Model $element): void {}

    /**
     * Dernière transformation avant l'enregistrement (ex. ranger un fichier envoyé).
     *
     * @param  array<string, mixed>  $donnees
     * @param  TModele|null  $element
     * @return array<string, mixed>
     */
    protected function completer(Request $request, array $donnees, ?Model $element): array
    {
        return $donnees;
    }

    public function index(): JsonResponse
    {
        return response()->json(['data' => $this->liste()->map(fn (Model $e) => $this->presenter($e))->values()]);
    }

    public function store(Request $request): JsonResponse
    {
        $classe = $this->modele();

        return $this->enregistrer($request, new $classe, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        return $this->enregistrer($request, $this->modele()::findOrFail($id), 200);
    }

    public function destroy(string $id): Response
    {
        $this->modele()::findOrFail($id)->delete();

        return response()->noContent();
    }

    /** @param  TModele  $element */
    private function enregistrer(Request $request, Model $element, int $code): JsonResponse
    {
        $this->preparer($request);
        $existant = $element->exists ? $element : null;
        $donnees = $request->validate($this->regles($request, $existant), $this->messages());
        $this->verifier($donnees, $existant);
        $donnees = $this->completer($request, $donnees, $existant);

        $element->fill($donnees)->save();

        return response()->json(['data' => $this->presenter($element->fresh())], $code);
    }

    /** Raccourci pour signaler une erreur sur un champ. */
    protected function erreur(string $champ, string $message): never
    {
        throw ValidationException::withMessages([$champ => $message]);
    }
}
