<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_l_api_repond_ok_quand_la_base_est_accessible(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertExactJson([
                'status' => 'ok',
                'app' => config('app.name'),
                'database' => 'ok',
            ]);
    }

    public function test_l_api_repond_503_quand_la_base_est_inaccessible(): void
    {
        // On simule une panne en pointant vers une base qui n'existe pas.
        $connexion = config('database.default');
        config(["database.connections.{$connexion}.database" => 'base_inexistante']);
        DB::purge($connexion);

        $this->getJson('/api/health')
            ->assertStatus(503)
            ->assertJson([
                'status' => 'error',
                'database' => 'error',
            ])
            // Le message technique ne doit pas fuiter vers le public.
            ->assertDontSee('base_inexistante');
    }
}
