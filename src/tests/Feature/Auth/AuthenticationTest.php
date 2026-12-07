<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('login screen can be rendered', function () {
    $this->withoutVite();
    $this->get(route('login'))->assertOk();
});

test('configured static credentials login as the real initial administrator', function () {
    $user = User::factory()->create(['username' => config('initial_admin.username'), 'is_active' => true]);

    $this->post(route('login'), [
        'username' => config('initial_admin.username'),
        'password' => config('initial_admin.password'),
    ])->assertRedirect(route('office.dashboard'));

    $this->assertAuthenticatedAs($user);
});

test('login rejects credentials from another database user', function () {
    User::factory()->create(['username' => 'another-user', 'password' => 'another-password']);

    $this->post(route('login'), ['username' => 'another-user', 'password' => 'another-password'])
        ->assertSessionHasErrors('username');

    $this->assertGuest();
});

test('inactive initial administrator cannot login', function () {
    User::factory()->create(['username' => config('initial_admin.username'), 'is_active' => false]);

    $this->post(route('login'), [
        'username' => config('initial_admin.username'),
        'password' => config('initial_admin.password'),
    ])->assertSessionHasErrors('username');

    $this->assertGuest();
});

test('guests are redirected from the office dashboard to login', function () {
    $this->get(route('office.dashboard'))->assertRedirect(route('login'));
});

test('registration and password reset routes do not exist', function () {
    $this->get('/register')->assertNotFound();
    $this->get('/forgot-password')->assertNotFound();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('logout'))->assertRedirect(route('login'));
    $this->assertGuest();
});
