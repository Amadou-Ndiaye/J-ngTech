<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\MatiereRequest;
use App\Http\Resources\MatiereResource;
use App\Models\Matiere;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class MatiereController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MatiereResource::collection(Matiere::orderBy('libelle')->get());
    }

    public function store(MatiereRequest $request): JsonResponse
    {
        return (new MatiereResource(Matiere::create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function update(MatiereRequest $request, Matiere $matiere): MatiereResource
    {
        $matiere->update($request->validated());

        return new MatiereResource($matiere);
    }

    public function destroy(Matiere $matiere): Response
    {
        $matiere->delete();

        return response()->noContent();
    }
}
