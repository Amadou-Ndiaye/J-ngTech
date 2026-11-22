<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_la_racine_presente_l_api_en_json(): void
    {
        $this->getJson('/')
            ->assertOk()
            ->assertJson(['app' => config('app.name')]);
    }
}
