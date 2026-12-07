---
name: laravel-rbac-feature
description: Implement and maintain the project's base RBAC feature (manage roles, manage permissions) using Spatie Laravel Permission, and add the required permission seeder entry plus tests whenever any new feature introduces a protected resource.
---

# RBAC Base Feature

This project's two base features (besides auth) are:

1. **Kelola Role** (Manage Roles)
2. **Kelola Permission** (Manage Permissions)

Both are built on `spatie/laravel-permission`. Do not introduce a second RBAC package or a custom-built permission system.

## Data Model

Use Spatie's default `roles` and `permissions` tables (do not fork/rename them unless the project already did so). A `Role` has many `Permission` (many-to-many via `role_has_permissions`).

## Kelola Role — Feature Scope

- List roles (with permission count / assigned permissions).
- Create role (name).
- Edit role (rename, sync permissions).
- Delete role (guard: prevent deleting a role that is still assigned to users, or prevent deleting protected roles like `super-admin`).
- Assign/sync permissions to a role.

Suggested structure:

```
app/Http/Controllers/RoleController.php
app/Http/Requests/StoreRoleRequest.php
app/Http/Requests/UpdateRoleRequest.php
app/Policies/RolePolicy.php
app/Services/RoleService.php
resources/js/Pages/Roles/Index.tsx
resources/js/Pages/Roles/Create.tsx
resources/js/Pages/Roles/Edit.tsx
```

`RoleService` example:

```php
final class RoleService
{
    public function create(array $data): Role
    {
        return DB::transaction(function () use ($data) {
            $role = Role::create(['name' => $data['name']]);
            $role->syncPermissions($data['permissions'] ?? []);

            return $role;
        });
    }

    public function update(Role $role, array $data): Role
    {
        return DB::transaction(function () use ($role, $data) {
            $role->update(['name' => $data['name']]);
            $role->syncPermissions($data['permissions'] ?? []);

            return $role->refresh();
        });
    }

    public function delete(Role $role): void
    {
        abort_if(in_array($role->name, ['super-admin']), 403, 'Cannot delete a protected role.');
        abort_if($role->users()->exists(), 422, 'Cannot delete a role that is still assigned to users.');

        $role->delete();
    }
}
```

Required permissions for this feature itself (see seeder section below):

```
roles.view
roles.create
roles.update
roles.delete
```

## Kelola Permission — Feature Scope

- List permissions (grouped by resource prefix, e.g. group `roles.*`, `students.*`).
- Show which roles have a given permission.
- Creating permissions ad-hoc via UI is optional and should be guarded — in most cases permissions are defined by seeders (see below) because they map 1:1 to actual protected actions in code. If the project wants manual creation via UI, still require the same seeder entry so it stays in sync with what code actually enforces.

Required permissions for this feature itself:

```
permissions.view
permissions.assign
```

## Mandatory: Permission Seeder Convention

**Every feature that introduces a new protected resource MUST add its permissions to the central seeder — this is not optional.**

Central seeder file:

```
database/seeders/PermissionSeeder.php
```

Convention — one array of permission strings, grouped by resource, idempotent (`firstOrCreate`):

```php
final class PermissionSeeder extends Seeder
{
    protected array $permissions = [
        'roles' => ['view', 'create', 'update', 'delete'],
        'permissions' => ['view', 'assign'],

        // Add new resources here when a new feature ships, e.g.:
        // 'students' => ['view', 'create', 'update', 'delete'],
    ];

    public function run(): void
    {
        foreach ($this->permissions as $resource => $actions) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(['name' => "{$resource}.{$action}"]);
            }
        }
    }
}
```

Role-to-permission mapping seeder (kept separate, run after `PermissionSeeder`):

```
database/seeders/RoleSeeder.php
```

```php
final class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $superAdmin = Role::firstOrCreate(['name' => 'super-admin']);
        $superAdmin->syncPermissions(Permission::all());

        $admin = Role::firstOrCreate(['name' => 'admin']);
        $admin->syncPermissions(Permission::whereIn('name', [
            'roles.view', 'permissions.view',
        ])->get());
    }
}
```

`DatabaseSeeder` must call `PermissionSeeder` then `RoleSeeder` before anything that assigns roles to users.

### Workflow when adding ANY new feature with a protected resource

1. Add the resource's permission strings to `PermissionSeeder::$permissions`.
2. Run `php artisan db:seed --class=PermissionSeeder` (or full `db:seed` in dev) to sync.
3. Reference those permission strings in the feature's Policy / route middleware / Form Request.
4. Write a Feature test (see below) asserting the permission is enforced.

Do not hardcode permission strings only inside a Policy without also registering them in the seeder — the seeder is the source of truth for what permissions exist.

## Mandatory: Tests

Every RBAC-protected resource needs a Feature test covering at minimum:

```
tests/Feature/Roles/RoleManagementTest.php
tests/Feature/Permissions/PermissionManagementTest.php
```

Minimum cases per protected resource (apply this same pattern to every future feature too):

```php
public function test_guest_cannot_access_roles(): void
{
    $this->get(route('roles.index'))->assertRedirect(route('login'));
}

public function test_user_without_permission_cannot_view_roles(): void
{
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('roles.index'))
        ->assertForbidden();
}

public function test_user_with_permission_can_view_roles(): void
{
    $user = User::factory()->create();
    $user->givePermissionTo('roles.view');

    $this->actingAs($user)
        ->get(route('roles.index'))
        ->assertOk();
}

public function test_creating_role_requires_valid_data(): void
{
    $user = User::factory()->create();
    $user->givePermissionTo('roles.create');

    $this->actingAs($user)
        ->post(route('roles.store'), ['name' => ''])
        ->assertSessionHasErrors('name');
}

public function test_user_with_permission_can_create_role_with_permissions(): void
{
    $user = User::factory()->create();
    $user->givePermissionTo('roles.create');
    $permission = Permission::firstOrCreate(['name' => 'roles.view']);

    $this->actingAs($user)
        ->post(route('roles.store'), [
            'name' => 'editor',
            'permissions' => [$permission->id],
        ])
        ->assertRedirect(route('roles.index'));

    $this->assertDatabaseHas('roles', ['name' => 'editor']);
}
```

**Rule of thumb for every new feature going forward**: when you add a resource, you add (a) its permission entries in `PermissionSeeder`, and (b) a Feature test file mirroring the pattern above (guest blocked → no-permission blocked → with-permission allowed → validation → happy path). Treat this as part of "done", not optional polish.

## Do Not

- Do not build a custom roles/permissions table from scratch.
- Do not check permissions with raw `session()`/config-based flags instead of Spatie.
- Do not let a feature ship without its permission being registered in `PermissionSeeder`.
- Do not let a protected resource ship without at least the authorization test cases above.
