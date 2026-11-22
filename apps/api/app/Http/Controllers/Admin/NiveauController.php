<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\NiveauRequest;
use App\Http\Resources\NiveauResource;
use App\Models\Niveau;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class NiveauController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $niveaux = Niveau::with('cycle')
            ->join('cycles', 'cycles.id', '=', 'niveaux.cycle_id')
            ->orderBy('cycles.ordre')
            ->orderBy('niveaux.ordre')
            ->select('niveaux.*')
            ->get();

        return NiveauResource::collection($niveaux);
    }

    public function store(NiveauRequest $request): JsonResponse
    {
        $niveau = Niveau::create($request->validated())->load('cycle');

        return (new NiveauResource($niveau))->response()->setStatusCode(201);
    }

    public function update(NiveauRequest $request, Niveau $niveau): NiveauResource
    {
        $niveau->update($request->validated());

        return new NiveauResource($niveau->load('cycle'));
    }

    public function destroy(Niveau $niveau): Response
    {
        $niveau->delete();

        return response()->noContent();
    }
}
