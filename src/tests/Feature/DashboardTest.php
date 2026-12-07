<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('guests are redirected to login from the office dashboard', function () {
    $this->get(route('office.dashboard'))->assertRedirect(route('login'));
});

test('authenticated users can visit the office dashboard', function () {
    $this->withoutVite();

    $this->actingAs(User::factory()->create())
        ->get(route('office.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('office/dashboard'));
});
