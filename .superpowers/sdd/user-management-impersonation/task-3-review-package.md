# Task 3 review package

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; inspect the current files directly. Review
the Task 3 surface:

- `app/Http/Middleware/EnsureUserIsActive.php`
- `app/Http/Controllers/Office/UserController.php`
- `app/Services/UserManagementService.php`
- `bootstrap/app.php`
- `routes/web.php`
- `tests/Feature/Users/UserManagementTest.php`

Task 2 policy/request/service contracts and Task 1 lifecycle model are
prerequisites. Do not modify files.

Verify:

1. Office/Student groups apply `active-user` after auth while logout remains
   auth-only;
2. middleware behavior for suspended/soft-deleted users is safe and preserves
   a clean login/logout path;
3. controller uses `UserPolicy`, `UpdateUserRolesRequest`, service delegation,
   Inertia flash, and correct redirect/status behavior;
4. restore/force-delete use `withTrashed` binding and force-delete blocks both
   active and trashed RPL application/assessor references with HTTP 409;
5. suspend/delete invalidates database sessions and Gate SSO sessions without
   deleting business records;
6. lifecycle operations log safely and use transactions/service-layer rules;
7. HTTP tests genuinely cover the required behavior and focused tests pass.

Report Critical, Important, and Minor findings, or explicitly approve.
