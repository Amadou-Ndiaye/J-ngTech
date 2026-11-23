<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Fichiers d'un élève (PDF d'une leçon ou d'un sujet, image) ouverts directement dans un
 * onglet : favori, historique, lien partagé, session expirée…
 * Au lieu d'afficher du texte technique (JSON), l'élève est renvoyé vers la bonne page du site :
 * « Se connecter » s'il n'est pas connecté, « Gratuit et Premium » si le contenu est réservé.
 * Les demandes faites par le site lui-même (et les images d'une leçon) ne changent pas.
 */
class OuvertureDansUnOnglet
{
    public function handle(Request $request, Closure $next): Response
    {
        $reponse = $next($request);

        if ($request->header('Sec-Fetch-Dest') !== 'document' || ! $reponse instanceof JsonResponse) {
            return $reponse;
        }

        $destination = match (true) {
            $reponse->getStatusCode() === 401 => '/connexion',
            $reponse->getStatusCode() === 403 && ($reponse->getData(true)['premium'] ?? false) => '/premium',
            default => null,
        };

        // Adresse relative : on reste sur le domaine du site, quel que soit le serveur.
        return $destination === null ? $reponse : response('', 302, ['Location' => $destination]);
    }
}
