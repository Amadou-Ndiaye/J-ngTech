<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\EtablissementRequest;
use App\Http\Resources\EtablissementResource;
use App\Models\Etablissement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class EtablissementController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return EtablissementResource::collection(Etablissement::orderBy('nom')->get());
    }

    public function store(EtablissementRequest $request): JsonResponse
    {
        return (new EtablissementResource(Etablissement::create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function update(EtablissementRequest $request, Etablissement $etablissement): EtablissementResource
    {
        $etablissement->update($request->validated());

        return new EtablissementResource($etablissement);
    }

    public function destroy(Etablissement $etablissement): Response
    {
        $etablissement->delete();

        return response()->noContent();
    }
}
