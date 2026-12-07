<?php

use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed([PermissionSeeder::class, RoleSeeder::class]);
});

test('guests are redirected from the theme settings', function () {
    $this->get(route('office.settings.theme.edit'))->assertRedirect(route('login'));
});

test('users without permission cannot update the theme', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('office.settings.theme.update'), [
            'primary_color' => '142.1 76.2% 36.3%',
        ])
        ->assertForbidden();
});

test('users with permission can update the primary color', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('settings.update-theme');

    $this->actingAs($user)
        ->patch(route('office.settings.theme.update'), [
            'primary_color' => '142.1 76.2% 36.3%',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('app_settings', [
        'key' => 'primary_color',
        'value' => '142.1 76.2% 36.3%',
    ]);
});

test('users with permission can update the primary color with an oklch preset', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('settings.update-theme');

    $this->actingAs($user)
        ->patch(route('office.settings.theme.update'), [
            'primary_color' => 'oklch(74.5% .184 86.047)',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('app_settings', [
        'key' => 'primary_color',
        'value' => 'oklch(74.5% .184 86.047)',
    ]);
});

test('users with permission can update a theme palette with the primary color', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('settings.update-theme');

    $this->actingAs($user)
        ->patch(route('office.settings.theme.update'), [
            'primary_color' => 'oklch(74.5% .184 86.047)',
            'theme_palette' => [
                'secondary' => 'oklch(86% .12 72)',
                'accent' => 'oklch(68% .16 48)',
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('app_settings', [
        'key' => 'theme_palette',
        'value' => json_encode([
            'secondary' => 'oklch(86% .12 72)',
            'accent' => 'oklch(68% .16 48)',
        ]),
    ]);
});

test('users with permission can save the academic yellow preset foreground color', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('settings.update-theme');

    $this->actingAs($user)
        ->patch(route('office.settings.theme.update'), [
            'primary_color' => 'oklch(74.5% .184 86.047)',
            'theme_palette' => [
                'secondary' => 'oklch(86% .12 72)',
                'accent' => 'oklch(68% .16 48)',
                'primaryForeground' => 'oklch(0.2 .04 86)',
            ],
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('app_settings', [
        'key' => 'theme_palette',
        'value' => json_encode([
            'secondary' => 'oklch(86% .12 72)',
            'accent' => 'oklch(68% .16 48)',
            'primaryForeground' => 'oklch(0.2 .04 86)',
        ]),
    ]);
});

test('invalid primary color format produces validation errors', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('settings.update-theme');

    $this->actingAs($user)
        ->patch(route('office.settings.theme.update'), [
            'primary_color' => 'red',
        ])
        ->assertSessionHasErrors('primary_color');
});
