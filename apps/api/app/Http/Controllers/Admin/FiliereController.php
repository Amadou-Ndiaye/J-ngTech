<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FiliereRequest;
use App\Http\Resources\FiliereResource;
use App\Models\Filiere;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class FiliereController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return FiliereResource::collection(
            Filiere::with('etablissement')->orderBy('libelle')->get(),
        );
    }

    public function store(FiliereRequest $request): JsonResponse
    {
        $filiere = Filiere::create($request->validated())->load('etablissement');

        return (new FiliereResource($filiere))->response()->setStatusCode(201);
    }

    public function update(FiliereRequest $request, Filiere $filiere): FiliereResource
    {
        $filiere->update($request->validated());

        return new FiliereResource($filiere->load('etablissement'));
    }

    public function destroy(Filiere $filiere): Response
    {
        $filiere->delete();

        return response()->noContent();
    }
}
