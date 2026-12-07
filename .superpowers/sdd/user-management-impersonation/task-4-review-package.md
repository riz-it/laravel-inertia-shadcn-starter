# Task 4 review package

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; inspect current files directly. Review:

- `app/Services/GateSsoService.php`
- `app/Exceptions/GateSsoException.php`
- `app/Http/Controllers/Auth/AuthController.php` (unchanged unless relevant)
- `tests/Feature/Auth/GateSsoTest.php`
- `tests/Feature/Auth/GateRoleSynchronizationTest.php`

Verify:

1. existing user lookup uses `withTrashed()` by subject then email, with row
   locking inside provisioning transaction;
2. suspended/soft-deleted matches throw a generic safe exception before
   `Auth::login`, Gate session creation, or duplicate provisioning;
3. existing callback error handling redirects to login and does not expose
   secrets;
4. Gate employee preserves asesor, missing employee removes asesor, and other
   local roles remain unchanged;
5. role synchronization is in the same lock/transaction path as provisioning
   and does not log token/session values;
6. focused Gate and combined User/Gate tests are green.

Do not modify files. Report Critical, Important, and Minor findings, or
explicitly approve.
