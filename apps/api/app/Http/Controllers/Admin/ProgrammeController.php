<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProgrammeRequest;
use App\Http\Resources\ProgrammeResource;
use App\Models\Programme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class ProgrammeController extends Controller
{
    private const RELATIONS = ['matiere', 'niveau.cycle', 'serie', 'filiere.etablissement', 'uniteEnseignement'];

    public function index(): AnonymousResourceCollection
    {
        $programmes = Programme::with(self::RELATIONS)
            ->join('niveaux', 'niveaux.id', '=', 'programmes.niveau_id')
            ->join('cycles', 'cycles.id', '=', 'niveaux.cycle_id')
            ->join('matieres', 'matieres.id', '=', 'programmes.matiere_id')
            ->orderBy('cycles.ordre')
            ->orderBy('niveaux.ordre')
            ->orderBy('programmes.semestre')
            ->orderBy('matieres.libelle')
            ->select('programmes.*')
            ->get();

        return ProgrammeResource::collection($programmes);
    }

    public function store(ProgrammeRequest $request): JsonResponse
    {
        $programme = Programme::create($request->validated())->load(self::RELATIONS);

        return (new ProgrammeResource($programme))->response()->setStatusCode(201);
    }

    public function update(ProgrammeRequest $request, Programme $programme): ProgrammeResource
    {
        $programme->update($request->validated());

        return new ProgrammeResource($programme->load(self::RELATIONS));
    }

    public function destroy(Programme $programme): Response
    {
        if ($programme->sujets()->exists()) {
            throw ValidationException::withMessages([
                'programme' => 'Cette matière a des sujets d’entraînement : supprimez-les d’abord (page « Sujets d’examen »).',
            ]);
        }
        $programme->delete();

        return response()->noContent();
    }
}
