<?php

namespace App\Http\Controllers;

use App\Services\Notifications;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Notifications\DatabaseNotification;

/** Notifications internes de l'utilisateur connecté (cloche de l'en-tête). */
class NotificationController extends Controller
{
    /** Nombre maximal de notifications renvoyées. */
    private const LIMITE = 20;

    public function index(Request $request): JsonResponse
    {
        $utilisateur = $request->user();
        (new Notifications($utilisateur))->actualiser();

        $liste = $utilisateur->notifications()->latest()->limit(self::LIMITE)->get();

        return response()->json([
            'data' => $liste->map(fn (DatabaseNotification $n) => [
                'id' => $n->id,
                'genre' => $n->data['genre'] ?? null,
                'titre' => $n->data['titre'] ?? '',
                'message' => $n->data['message'] ?? '',
                'lien' => $n->data['lien'] ?? null,
                'lue' => $n->read_at !== null,
                'date' => $n->created_at?->toIso8601String(),
            ])->values(),
            'non_lues' => $utilisateur->unreadNotifications()->count(),
        ]);
    }

    /** Marque une notification comme lue (seulement les siennes). */
    public function lire(Request $request, string $id): Response
    {
        $request->user()->notifications()->findOrFail($id)->markAsRead();

        return response()->noContent();
    }

    public function toutLire(Request $request): Response
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return response()->noContent();
    }
}
