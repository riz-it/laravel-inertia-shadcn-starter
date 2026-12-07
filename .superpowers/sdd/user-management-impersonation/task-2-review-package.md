# Task 2 review package

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; review the current files directly. The
implementation scope is:

- `app/Services/UserManagementService.php`
- `app/Policies/UserPolicy.php`
- `app/Http/Requests/UpdateUserRolesRequest.php`
- `app/Providers/AppServiceProvider.php`
- `tests/Feature/Users/UserManagementTest.php`

Task 1 prerequisites are also present in `app/Models/User.php`,
`database/seeders/PermissionSeeder.php`, and the lifecycle migration.

Review against Task 2 of the approved plan and
`.superpowers/sdd/user-management-impersonation/task-2-brief.md`:

1. `paginate` status/search/role/sort behavior and eager loading;
2. Gate-owned role preservation and rejection;
3. `asesor` requiring `employee` without partial role mutation;
4. policy capability checks and self/super-admin/trashed target guards;
5. Form Request authorization and non-trashed role validation;
6. policy registration and focused test coverage.

Do not modify files. Report Critical, Important, and Minor findings, or
explicitly approve the task.
