# Task 6 review package

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; inspect current files directly. Review:

- `app/Services/ImpersonationService.php`
- `app/Http/Controllers/Office/UserController.php`
- `routes/web.php`
- `app/Services/GateSsoService.php`
- `app/Providers/AppServiceProvider.php`
- `resources/js/components/users/user-row-actions.tsx`
- `resources/js/routes/office/users/index.ts`
- `tests/Feature/Users/ImpersonationTest.php`

Task 5 UI and Task 4 Gate behavior are prerequisites. Do not modify files.

Verify:

1. only super-admin can start through both policy and controller, even with
   `users.impersonate`; self/super-admin/suspended/trashed targets are blocked;
2. start and stop use the stable session keys, regenerate sessions, remap an
   existing GateSsoSession mapping, and never create a Gate identity row for a
   local target;
3. stop restores the original user, clears state, and survives invalid state
   safely;
4. logout while impersonating logs out/removes the original Gate mapping and
   records the original user as causer;
5. activity logs use original as causer and target as performed-on without
   token/session secrets;
6. route middleware/order and controller redirects are correct, including
   auth-only stop route;
7. AppServiceProvider's Gate::before does not accidentally weaken or bypass
   target-level impersonation guards;
8. run the focused PHP tests, combined Gate tests, route list check, Node
   regression, TypeScript, Pint, and PHPStan.

Do not modify files. Report Critical, Important, and Minor findings, or
explicitly approve.
