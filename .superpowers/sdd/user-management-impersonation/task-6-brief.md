# Task 6 brief — impersonation backend and Gate session remapping

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

Use the auth-static, authorization, service-layer, and activity-log
conventions. The workspace has no Git metadata; work directly in the current
workspace. Keep impersonation strictly server-authorized and limited to the
Office user-management flow.

## Files in scope

- Test: `tests/Feature/Users/ImpersonationTest.php`
- Create: `app/Services/ImpersonationService.php`
- Modify: `app/Http/Controllers/Office/UserController.php`
- Modify: `routes/web.php`
- Modify: `app/Services/GateSsoService.php`
- Modify `resources/js/components/users/user-row-actions.tsx` only to enable
  the already-designed impersonation action now that its route exists.

Do not add registration, password reset, local password login, or any new
identity provider. Do not modify Gate provisioning/role synchronization rules
from Task 4 except for logout ownership/remapping.

## Service contract

Implement these typed methods in `ImpersonationService`:

```php
start(User $target): void
stop(): User
isActive(): bool
originalUser(): ?User
targetSummary(): ?array
```

Use stable session keys:

- `impersonation.original_user_id`
- `impersonation.target_user_id`

`targetSummary()` must expose only safe display data (`id`, `name`,
`username`, `email`) and never tokens/session identifiers.

### Start

The controller authorizes `impersonate` with `UserPolicy`; the service must
still validate session state and reject self, super-admin, suspended, trashed,
or missing targets so direct service calls cannot create an unsafe state.

1. Capture the current authenticated original user and current local session
   ID.
2. Store original/target IDs in the session.
3. `Auth::login($target)` and regenerate the session.
4. Move an existing `GateSsoSession.local_session_id` mapping from the old
   session ID to the new one; never create a Gate identity row for a local
   target.
5. Log through `activity('auth')`, with original user as `causedBy` and target
   as `performedOn`. Do not log tokens or raw session values.

### Stop

1. Read and validate the original ID from session; reject missing/invalid
   state.
2. Capture the current session ID and target user.
3. Restore the original with `Auth::loginUsingId`, regenerate the session, and
   remap the existing Gate session mapping to the new ID.
4. Forget both impersonation keys.
5. Log with original as causer and target as performed-on, then return the
   restored `User`.

The service only changes the authenticated Laravel session. It must not create
Gate subject/session records for a target who is not the original SSO user.

## Routes/controller/logout

Add:

- `POST /office/users/{user}/impersonate` named `office.users.impersonate`,
  inside the authenticated active Office group;
- `POST /impersonation/stop` named `impersonation.stop`, outside the Office
  active-user group but behind `auth` so a suspended impersonated target can
  still exit.

The controller start method authorizes with UserPolicy, delegates to the
service, and redirects to the target's normal landing area. Stop delegates to
the service and redirects to `office.dashboard`.

Update `GateSsoService::logout` to resolve the original impersonator before
invalidating the session. Log logout ownership against the original user and
delete the remapped `GateSsoSession` row for the current local session. Full
logout must clear the impersonation session state through normal session
invalidation.

Enable the existing row-action impersonation confirmation to POST the new
route only when `can_impersonate` is true. Keep backend policy authoritative.

## Tests (TDD)

Create `tests/Feature/Users/ImpersonationTest.php` covering:

1. non-super-admin denied even with `users.impersonate`;
2. self and super-admin targets denied;
3. suspended and trashed targets denied;
4. start stores IDs, logs in target, remaps an existing Gate session, and
   writes original→target activity;
5. stop restores original, regenerates/remaps, clears keys, and logs target;
6. logout while impersonating removes the original Gate session mapping and
   records original user as logout causer;
7. no Gate identity row is created for a local target.

Run:

```text
php artisan test tests/Feature/Users/ImpersonationTest.php
php artisan test tests/Feature/Users/ImpersonationTest.php tests/Feature/Auth/GateSsoTest.php
vendor/bin/pint --test app/Services/ImpersonationService.php app/Services/GateSsoService.php app/Http/Controllers/Office/UserController.php tests/Feature/Users/ImpersonationTest.php
vendor/bin/phpstan analyse app/Services/ImpersonationService.php app/Services/GateSsoService.php app/Http/Controllers/Office/UserController.php --no-progress
```

Do not claim completion if focused tests or static checks fail.
