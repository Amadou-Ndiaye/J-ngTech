<?php

namespace Tests\Feature\Admin;

use App\Models\Niveau;
use App\Models\User;
use Database\Seeders\StructureSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Base des tests d'administration : structure de référence chargée
 * et administrateur connecté.
 */
abstract class AdminTestCase extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Referer', 'http://localhost:4200');
        $this->seed(StructureSeeder::class);
        $this->actingAs(User::factory()->admin()->create());
    }

    protected function niveau(string $code): Niveau
    {
        return Niveau::where('code', $code)->firstOrFail();
    }
}
