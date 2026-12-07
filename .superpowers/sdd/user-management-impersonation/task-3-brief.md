# Task 3 brief — lifecycle operations, Office routes, and active-user protection

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

Work directly in the current workspace because there is no Git metadata. Keep
this task limited to the listed backend files. Task 2 is complete and already
provides `UserPolicy`, `UpdateUserRolesRequest`, and the typed
`UserManagementService` contract.

## Files in scope

- Modify `tests/Feature/Users/UserManagementTest.php`.
- Create `app/Http/Middleware/EnsureUserIsActive.php`.
- Create `app/Http/Controllers/Office/UserController.php`.
- Modify `bootstrap/app.php`.
- Modify `routes/web.php`.
- Modify `app/Services/UserManagementService.php`.

Do not touch Gate SSO synchronization, frontend pages, or impersonation in
this task. Use the Office area for the controller/routes.

## Required HTTP surface

Implement these controller methods with typed responses:

```php
index(Request $request): Response
updateRoles(UpdateUserRolesRequest $request, User $user): RedirectResponse
suspend(User $user): RedirectResponse
resume(User $user): RedirectResponse
destroy(User $user): RedirectResponse
restore(User $user): RedirectResponse
forceDelete(User $user): RedirectResponse
```

Add named Office routes under the existing `office` + `auth` group:

- `GET /office/users` → `office.users.index`
- `PATCH /office/users/{user}/roles` → `office.users.roles.update`
- `PATCH /office/users/{user}/suspend` → `office.users.suspend`
- `PATCH /office/users/{user}/resume` → `office.users.resume`
- `DELETE /office/users/{user}` → `office.users.destroy`
- `PATCH /office/users/{user}/restore` → `office.users.restore`
- `DELETE /office/users/{user}/force` → `office.users.force-delete`

Use the matching `UserPolicy` ability in controller authorization and let the
service perform mutations. Restore and force-delete routes must use
`withTrashed()` route binding. Use the existing `Inertia::flash('toast', ...)`
pattern and redirect to `office.users.index` after mutations.

The index must pass a server-side paginator from
`UserManagementService::paginate($request->only([...]))`, plus the available
non-trashed roles needed by the future role dialog. Do not build a client-side
database list.

## Service lifecycle behavior

Keep the existing typed service methods and implement them through the service
layer, with transactions and explicit activity entries:

- `suspend`: set `suspended_at` to now, invalidate target sessions, and log;
- `resume`: clear `suspended_at` and log;
- `delete`: soft-delete, invalidate target sessions, and log;
- `restore`: restore the trashed user and log;
- `forceDelete`: reject business references, detach role pivots, delete
  `GateSsoSession` rows, force-delete the user, and log.

Add a private `invalidateSessions(User $user)` that deletes rows from
`config('session.table', 'sessions')` by `user_id` and deletes the user's
`GateSsoSession` records. Do not delete RPL applications, requirements,
assessor assignments, or other business records as a side effect.

Force-delete must return an HTTP 409 conflict when the target is referenced by
either `rpl_applications` or `rpl_program_study_assessors` (including soft
deleted applications). Use the existing Eloquent models/query conventions;
do not add or alter legacy database structure. The service remains the final
guard against destructive business-reference deletion.

## Active-user middleware

Create `EnsureUserIsActive` and register it as the `active-user` alias in
`bootstrap/app.php`. Apply it after `auth` on both existing Student and Office
groups, but leave `POST /logout` on `auth` only.

For a suspended authenticated user, invalidate the current session and
redirect to the login route with an account-status error. A soft-deleted user
must not continue an authenticated request. Avoid exposing secrets or raw SSO
tokens. Preserve a clean logout path.

## Tests (TDD)

Extend the focused Pest feature test with HTTP assertions for:

1. guest redirected from `office.users.index`;
2. authenticated user without `users.view` gets 403;
3. super-admin receives paginated user data, filters, and roles;
4. authorized role assignment redirects and changes local roles only;
5. suspend sets the timestamp, removes target database sessions, and
   redirects;
6. a suspended user receives a login redirect from an Office request;
7. resume clears the timestamp;
8. delete/restore/force-delete enforce permissions and trashed visibility;
9. force-delete returns 409 when an RPL application or assessor assignment
   references the target.

Run:

```text
php artisan test tests/Feature/Users/UserManagementTest.php
php artisan test tests/Feature/Users/UserManagementTest.php tests/Feature/Auth/GateSsoTest.php
```

Run Pint and focused PHPStan. Do not claim completion if the focused tests are
not green. Keep the Task 2 Gate synchronization lock requirement documented
for Task 4; do not modify `GateSsoService` here.
