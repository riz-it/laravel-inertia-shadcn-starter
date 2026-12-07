# Task 1: Register user permissions and add lifecycle fields

## Where this fits

This is the first backend foundation task for the approved User Management and Impersonation feature. It creates the permission registry and user lifecycle primitives required by every later task.

## Files

- Test: tests/Feature/Users/UserManagementTest.php
- Modify: database/seeders/PermissionSeeder.php
- Modify: app/Models/User.php
- Create: database/migrations/2026_08_14_000001_add_user_lifecycle_fields_to_users_table.php

## Required behavior

1. PermissionSeeder must register exactly these user-management permissions in its grouped array:
   - users.view
   - users.assign-roles
   - users.suspend
   - users.delete
   - users.restore
   - users.force-delete
   - users.impersonate
2. The users migration must add suspended_at as a nullable indexed timestamp and deleted_at via softDeletes().
3. User must use SoftDeletes and LogsActivity.
4. User must cast suspended_at and deleted_at as datetimes.
5. User activity logging must include only safe fields: name, username, email, suspended_at, and deleted_at. Do not log passwords, Gate tokens, raw session data, or other secrets. Use log name users, logOnlyDirty, and do not log empty changes.
6. Existing User HasRoles, fillable behavior, hidden credentials, and Gate identity fields must remain working.

## TDD sequence

1. Write tests first in tests/Feature/Users/UserManagementTest.php:
   - run PermissionSeeder and assert every users.* permission exists;
   - create a user and assert suspended_at is null;
   - delete a user and assert the active query excludes it while User::withTrashed() finds it;
   - set suspended_at, refresh, and assert the datetime cast returns Carbon.
2. Run:

   php artisan test tests/Feature/Users/UserManagementTest.php

   It must fail for the missing lifecycle behavior before production changes.
3. Implement the minimum migration/model/seeder changes.
4. Run the same test and confirm it passes.

## Constraints

- Do not implement service, policy, routes, middleware, UI, Gate synchronization, or impersonation in this task.
- Do not add packages.
- Use existing project conventions for model activity logging and migrations.
- Work directly in the current workspace and list every changed file in the report.

## Report

Write the implementation report to:

.superpowers/sdd/user-management-impersonation/task-1-report.md

The report must include the files changed, red test command/result, green test command/result, lint/type checks run, and any concerns.
