<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

uses(RefreshDatabase::class);

beforeEach(function () {
    app(PermissionRegistrar::class)->forgetCachedPermissions();
});

test('guest cannot access user management', function () {
    $this->get(route('office.users.index'))->assertRedirect(route('login'));
});

test('user without permission cannot view users', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('office.users.index'))
        ->assertForbidden();
});

test('permitted user can view users', function () {
    $this->withoutVite();
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::create(['name' => 'users.view']));

    $this->actingAs($actor)->get(route('office.users.index'))->assertOk();
});

test('user creation validates required fields', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::create(['name' => 'users.create']));
    $actor->givePermissionTo(Permission::create(['name' => 'users.assign-roles']));

    $this->actingAs($actor)->post(route('office.users.store'), [])
        ->assertSessionHasErrors(['name', 'username', 'email', 'password', 'roles']);
});

test('permitted user can create an active database user with a role', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::create(['name' => 'users.create']));
    $actor->givePermissionTo(Permission::create(['name' => 'users.assign-roles']));
    $role = Role::create(['name' => 'operator']);

    $this->actingAs($actor)->post(route('office.users.store'), [
        'name' => 'Payment Operator',
        'username' => 'payment-operator',
        'email' => 'operator@example.com',
        'password' => 'SecurePassword123!',
        'password_confirmation' => 'SecurePassword123!',
        'is_active' => true,
        'roles' => [$role->id],
    ])->assertRedirect(route('office.users.index'));

    $managedUser = User::query()->where('username', 'payment-operator')->firstOrFail();
    expect($managedUser->hasRole('operator'))->toBeTrue();
});

test('user cannot delete their own account', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::create(['name' => 'users.delete']));

    $this->actingAs($actor)->delete(route('office.users.destroy', $actor))->assertForbidden();
    $this->assertNotSoftDeleted($actor);
});

test('permitted user can soft delete and restore another user', function () {
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::create(['name' => 'users.delete']));
    $actor->givePermissionTo(Permission::create(['name' => 'users.restore']));
    $managedUser = User::factory()->create();

    $this->actingAs($actor)->delete(route('office.users.destroy', $managedUser))
        ->assertRedirect(route('office.users.index'));
    $this->assertSoftDeleted($managedUser);

    $this->patch(route('office.users.restore', $managedUser->id))
        ->assertRedirect(route('office.users.index'));
    $this->assertNotSoftDeleted($managedUser);
});
