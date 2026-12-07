<?php

use App\Models\Role;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed([PermissionSeeder::class, RoleSeeder::class]);
});

test('guests are redirected from the roles index', function () {
    $this->get(route('office.roles.index'))->assertRedirect(route('login'));
});

test('users without permission cannot view roles', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('office.roles.index'))
        ->assertForbidden();
});

test('users with permission can view roles', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.view');

    $this->actingAs($user)
        ->get(route('office.roles.index'))
        ->assertOk();
});

test('creating a role requires valid data', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.create', 'permissions.assign');

    $this->actingAs($user)
        ->post(route('office.roles.store'), ['name' => ''])
        ->assertSessionHasErrors('name');
});

test('users with permission can create a role with permissions', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.create', 'permissions.assign');
    $permission = Permission::firstOrCreate(['name' => 'roles.view']);

    $this->actingAs($user)
        ->post(route('office.roles.store'), [
            'name' => 'editor',
            'permissions' => [$permission->id],
        ])
        ->assertRedirect(route('office.roles.index'));

    $this->assertDatabaseHas('roles', ['name' => 'editor']);
    expect(Role::where('name', 'editor')->first()->hasPermissionTo('roles.view'))->toBeTrue();
});

test('role creation accepts string-encoded permission ids (form data)', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.create', 'permissions.assign');
    $permission = Permission::firstOrCreate(['name' => 'roles.view']);

    $this->actingAs($user)
        ->post(route('office.roles.store'), [
            'name' => 'writer',
            'permissions' => [(string) $permission->id],
        ])
        ->assertRedirect(route('office.roles.index'));

    $this->assertDatabaseHas('roles', ['name' => 'writer']);
    expect(Role::where('name', 'writer')->first()->hasPermissionTo('roles.view'))->toBeTrue();
});

test('users with permission can update a role and sync permissions', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.update', 'permissions.assign');
    $role = Role::create(['name' => 'editor']);
    $permission = Permission::firstOrCreate(['name' => 'roles.view']);

    $this->actingAs($user)
        ->patch(route('office.roles.update', $role), [
            'name' => 'writer',
            'permissions' => [$permission->id],
        ])
        ->assertRedirect(route('office.roles.index'));

    expect($role->fresh()->name)->toBe('writer');
    expect($role->fresh()->hasPermissionTo('roles.view'))->toBeTrue();
});

test('cannot delete the protected super-admin role', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.delete');
    $role = Role::where('name', 'super-admin')->firstOrFail();

    $this->actingAs($user)
        ->delete(route('office.roles.destroy', $role))
        ->assertForbidden();
});

test('cannot delete a role that is still assigned to users', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.delete');
    $role = Role::create(['name' => 'editor']);
    $user->assignRole('editor');

    $this->actingAs($user)
        ->delete(route('office.roles.destroy', $role))
        ->assertStatus(422);
});

test('users with permission can soft-delete a role', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.delete');
    $role = Role::create(['name' => 'editor']);

    $this->actingAs($user)
        ->delete(route('office.roles.destroy', $role))
        ->assertRedirect(route('office.roles.index'));

    $this->assertSoftDeleted('roles', ['id' => $role->id]);
});

test('users with permission can restore a role', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.restore');
    $role = Role::create(['name' => 'editor']);
    $role->delete();

    $this->actingAs($user)
        ->patch(route('office.roles.restore', $role))
        ->assertRedirect(route('office.roles.index'));

    expect(Role::find($role->id))->not->toBeNull();
});

test('users with permission can force-delete a role', function () {
    $user = User::factory()->create();
    $user->givePermissionTo('roles.force-delete');
    $role = Role::create(['name' => 'editor']);
    $role->delete();

    $this->actingAs($user)
        ->delete(route('office.roles.force-delete', $role))
        ->assertRedirect(route('office.roles.index'));

    expect(Role::withTrashed()->find($role->id))->toBeNull();
});
