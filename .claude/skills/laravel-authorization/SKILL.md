---
name: laravel-authorization
description: Apply Laravel Policies and Spatie Laravel Permission for authorization and RBAC. Use when implementing permissions, roles, policies, authorization checks, protected resources, or middleware guards on routes.
---

# Authorization

This project uses two authorization concepts together:

1. **Spatie Laravel Permission** — RBAC (does this role/user have this permission at all?)
2. **Laravel Policy** — resource-level (may this user act on this specific record?)

## Spatie Permission (RBAC)

Permission naming convention: lowercase `resource.action`.

```
roles.view
roles.create
roles.update
roles.delete

permissions.view
permissions.assign

students.view
students.create
students.update
students.delete
```

Roles represent responsibility, not individual permission combos:

```
super-admin
admin
staff
```

Do not create a new role for every permission combination.

### Super Admin

If the project uses Spatie's `Gate::before` for super-admin bypass, follow the existing implementation. Do not duplicate super-admin checks inside every Policy.

## Policy

Policies answer "may this user act on this specific resource instance". Combine with `can()` for RBAC:

```php
public function update(User $user, Student $student): bool
{
    return $user->can('students.update')
        && ($student->created_by === $user->id || $user->hasRole('admin'));
}
```

## Controller Usage

```php
$this->authorize('update', $student);
```

Do not manually scatter:

```php
if (!auth()->user()->can('students.update')) {
    abort(403);
}
```

when a Policy is appropriate — keep authorization boundary consistent.

## Route Middleware

For simple, non-record-specific gating, route middleware is acceptable:

```php
Route::middleware(['auth', 'permission:roles.view'])->group(function () {
    Route::get('/roles', [RoleController::class, 'index']);
});
```

Use Policy when the check depends on a specific model instance; use `permission:` middleware or `can()` when it's a flat capability check.

## Managing Roles & Permissions (base feature)

This project's base RBAC feature includes:

- **Kelola Role**: CRUD role, assign/detach permissions to a role.
- **Kelola Permission**: list/create permissions (usually seeded, rarely created ad-hoc via UI), view which roles have a permission.

Standard flow for these two resources:

```
RoleController / PermissionController
    → Form Request (validation)
    → Policy (authorize acting on a specific role/permission)
    → RoleService / PermissionService (business ops, e.g. sync permissions)
    → Spatie models (Role, Permission)
```

See `laravel-rbac-feature` skill for full implementation conventions of this base feature.

## Avoid Permission Checks Everywhere

Do not scatter `$user->can(...)` throughout business logic. Authorization should happen at the application boundary (Form Request `authorize()`, Controller `$this->authorize()`, route middleware) — not deep inside services.
