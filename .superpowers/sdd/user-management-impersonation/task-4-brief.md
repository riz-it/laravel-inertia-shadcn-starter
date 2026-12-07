# Task 4 brief — Gate lifecycle checks and asesor synchronization

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; work directly in the current workspace.
Task 3 is complete. Keep this task limited to:

- `tests/Feature/Auth/GateSsoTest.php`
- `tests/Feature/Auth/GateRoleSynchronizationTest.php`
- `app/Services/GateSsoService.php`
- `app/Exceptions/GateSsoException.php`
- `app/Http/Controllers/Auth/AuthController.php` only if callback status
  handling genuinely requires it.

Do not touch frontend, user-management routes, or impersonation.

## Required Gate behavior

### Provisioning and account status

`GateSsoService::provisionUser(array $profile): User` must look up existing
accounts with `withTrashed()` by Gate subject first and email second. The
lookup and status check must happen inside the existing transaction, with the
user row locked before updating roles/profile. If the match is soft-deleted or
suspended, throw a dedicated `GateSsoException::accountUnavailable()` before
`Auth::login()` or any new Gate session mapping is created.

Keep the exception message user-safe and generic (no token, raw session, or
database details). The existing callback should redirect to login with the
message through the existing `GateSsoException` catch. Do not create a
duplicate account when a matching unavailable account exists.

The new exception factory must preserve all existing exception behavior.

### Gate role synchronization

Gate remains the source of truth for `super-admin`, `employee`, and `student`.
Local roles remain intact except for the invariant below:

- Gate `employee` present: preserve manually assigned local `asesor`;
- Gate `employee` absent: remove local `asesor` and log the removal;
- all other local roles remain unchanged.

The role synchronization must run in the same transaction as provisioning and
use the same user-row `lockForUpdate()` convention as
`UserManagementService::syncLocalRoles`, so concurrent local assignment and
Gate synchronization cannot commit an `asesor` role without `employee`.
Activity properties may include previous/current Gate and local role names,
but must never include access tokens, ID tokens, or raw session values.

Do not change the existing Gate role map or student/employee role definitions.

## TDD tests

Add or update tests for:

1. suspended account callback redirects to login with account-unavailable
   error and never authenticates;
2. soft-deleted account callback does the same and does not create a duplicate;
3. Gate employee login preserves manually assigned asesor;
4. Gate login without employee removes asesor;
5. ordinary local roles remain unchanged through both cases;
6. no account-status error exposes token/session values.

Run:

```text
php artisan test tests/Feature/Auth/GateSsoTest.php tests/Feature/Auth/GateRoleSynchronizationTest.php
php artisan test tests/Feature/Users/UserManagementTest.php tests/Feature/Auth/GateSsoTest.php
```

Run Pint and PHPStan on the changed PHP files. Do not claim completion unless
the focused tests are green.
