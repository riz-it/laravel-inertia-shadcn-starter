# Task 2 correction brief

Apply only the verified review corrections to the current Task 2 files:

1. `UserPolicy::resume` must authorize `users.suspend`, require a suspended
   non-trashed target (`suspended_at` not null and `trashed()` false), and keep
   the operation distinct from `restore`, which uses `users.restore`.
2. In `UserManagementService::syncLocalRoles`, perform the employee check
   inside the transaction against a freshly loaded row locked with
   `lockForUpdate()`, then compute Gate-managed roles from that locked user's
   current roles before syncing. A concurrent Gate role change must not allow
   assigning `asesor` after `employee` has been removed.
3. Normalize unknown pagination statuses to `active` instead of accidentally
   returning suspended users.
4. Add focused tests for resume authorization/target state, unknown status
   fallback, and Form Request authorization/non-trashed role validation when
   practical without expanding scope.

Keep the existing Task 2 file scope. Run the focused Pest test and formatter/
static checks. Do not touch routes, Gate SSO, frontend, or impersonation.
