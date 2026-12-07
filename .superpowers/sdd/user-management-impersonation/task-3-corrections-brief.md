# Task 3 correction brief

Apply the verified Task 3 review corrections only:

1. In `UserManagementService::forceDelete`, keep the operation inside a
   transaction, first load the target user by primary key with
   `lockForUpdate()` (including trashed rows), then check both
   `RplApplication::withTrashed()` and `RplProgramStudyAssessor` references,
   detach roles, invalidate sessions/Gate SSO sessions, and force-delete the
   locked model. This prevents a concurrent RPL reference from being created
   between the check and cascade delete.
2. Extend `tests/Feature/Users/UserManagementTest.php` to verify that suspend
   removes a target `gate_sso_sessions` row and that soft delete also removes
   target application and Gate session rows. Keep tests focused and use the
   existing GateSsoSession model/schema conventions.

Do not modify GateSsoService, frontend, or impersonation. Run the focused
UserManagement/GateSso tests, Pint, and PHPStan.
