# Task 2 brief — local role synchronization and authorization

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The repository has no `.git` metadata, so this brief is the fallback for the
official SDD task workspace. Work directly in `D:\PUSIM\App\new-rpl` and do
not touch routes, Gate SSO, frontend pages, or impersonation in this task.

## Files in scope

- Modify `tests/Feature/Users/UserManagementTest.php` with failing-then-green tests.
- Create `app/Policies/UserPolicy.php`.
- Create `app/Http/Requests/UpdateUserRolesRequest.php`.
- Create `app/Services/UserManagementService.php`.
- Modify `app/Providers/AppServiceProvider.php` to register the policy.

Task 1 already added the lifecycle migration, `User` soft deletes/activity
logging, and the seven `users.*` permission names.

## Required behavior

### `UserManagementService`

Expose these typed methods; lifecycle methods may be implemented as the
service contract requires, but Task 3 owns their HTTP routes/controller use:

```php
paginate(array $filters, int $perPage = 15): LengthAwarePaginator
syncLocalRoles(User $user, array $roleNames): User
suspend(User $user): void
resume(User $user): void
delete(User $user): void
restore(User $user): void
forceDelete(User $user): void
```

`paginate` must:

- query `User::query()` and call `withTrashed()` only for `all`/`trashed` views;
- search `name`, `email`, and `username` in one grouped LIKE condition;
- filter by role with `whereHas('roles')`;
- allow sorting only by `name`, `email`, `username`, or `created_at`;
- return `paginate($perPage)->withQueryString()` and eager-load `roles:id,name`.

`syncLocalRoles` must:

- reject Gate-owned `super-admin`, `student`, and `employee` in submitted roles;
- resolve only existing non-trashed roles;
- reject `asesor` for a user who does not currently have `employee`, using a
  `ValidationException` on `roles` and leaving roles unchanged;
- preserve the user's current Gate-managed role names while replacing only
  submitted local roles;
- wrap role sync and an explicit activity log entry in a transaction.

The Gate-managed names are read-only in this feature. Local `asesor` is
assignable only to an employee; employee is not automatically asesor.

### `UserPolicy`

Implement and type these methods:

```php
viewAny(User $user): bool
assignRoles(User $user, User $target): bool
suspend(User $user, User $target): bool
resume(User $user, User $target): bool
delete(User $user, User $target): bool
restore(User $user, User $target): bool
forceDelete(User $user, User $target): bool
impersonate(User $user, User $target): bool
```

Use Spatie capability checks for the matching `users.*` permission. Target
guards:

- self cannot be suspended, deleted, or force-deleted;
- targets with `super-admin` cannot be suspended or deleted;
- restore requires a trashed target;
- force delete requires a trashed target;
- impersonation requires a super-admin actor, a different target, and an
  active non-super-admin target.

Register `Gate::policy(User::class, UserPolicy::class)` in
`AppServiceProvider`.

### `UpdateUserRolesRequest`

- authorize with `users.assign-roles`;
- validate `roles` as a required array of existing non-trashed role names;
- leave Gate-role and asesor invariants to the service as the final guard.

## Tests required

Extend `tests/Feature/Users/UserManagementTest.php` with focused tests for:

1. pagination search, active/suspended/trashed/all views, role filter, and
   sorting allowlist;
2. preserving Gate roles while replacing local roles;
3. rejecting asesor for non-employee without changing roles;
4. assigning asesor to an employee;
5. denying `viewAny` without `users.view`;
6. denying `assignRoles` without `users.assign-roles`;
7. self and super-admin lifecycle policy guards.

Use the project's existing Pest factories/permission seeding conventions.
Run `php artisan test tests/Feature/Users/UserManagementTest.php` and any
focused formatter/static checks before reporting completion. Do not claim
completion if the focused test is not green.
