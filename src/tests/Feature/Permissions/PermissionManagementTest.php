<?php

use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed([PermissionSeeder::class, RoleSeeder::class]);
});

test('guests are redirected from the permissions index', function () {
    $this->get(route('office.permissions.index'))->assertRedirect(route('login'));
});

test('users without permission cannot view permissions', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('office.permissions.index'))
        ->assertForbidden();
});

test('users with permission can view permissions', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('permissions.view');

    $this->actingAs($user)
        ->get(route('office.permissions.index'))
        ->assertOk();
});
