<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SerieRequest;
use App\Http\Resources\SerieResource;
use App\Models\Serie;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class SerieController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return SerieResource::collection(Serie::orderBy('code')->get());
    }

    public function store(SerieRequest $request): JsonResponse
    {
        return (new SerieResource(Serie::create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function update(SerieRequest $request, Serie $serie): SerieResource
    {
        $serie->update($request->validated());

        return new SerieResource($serie);
    }

    public function destroy(Serie $serie): Response
    {
        $serie->delete();

        return response()->noContent();
    }
}
