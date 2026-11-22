<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CycleResource;
use App\Models\Cycle;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Les 3 cycles sont fixes : lecture seule. */
class CycleController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return CycleResource::collection(Cycle::with('niveaux')->orderBy('ordre')->get());
    }
}
