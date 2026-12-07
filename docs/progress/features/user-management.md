# Feature: Kelola User

## Status

Implemented - 2026-12-01

## Scope

- Server-side paginated user listing with search, sorting, and active/trashed filters.
- Create and update database users, including optional password replacement.
- Assign one or more active Spatie roles.
- Activate/deactivate accounts and enforce active status on Office requests.
- Soft delete, restore, and separately permissioned force delete.
- Prevent a user from deleting or deactivating their own account.

## Backend

- Controller: `app/Http/Controllers/Office/UserController.php`
- Service: `app/Services/UserService.php`
- Policy: `app/Policies/UserPolicy.php`
- Requests: `StoreUserRequest`, `UpdateUserRequest`
- Permissions: `users.view/create/update/delete/restore/force-delete/assign-roles`

## Frontend

- Pages: `resources/js/pages/office/users/{index,create,edit}.tsx`
- Components: `resources/js/components/users/{user-form,user-row-actions}.tsx`
- Uses the shared server-side DataTable and existing Office layout.

## Tests

- `tests/Feature/Users/UserManagementTest.php`
- `tests/Feature/Auth/AuthenticationTest.php`

## Known Limitations / TODO

- No bulk user operations.
- Managed users are RBAC records and cannot log in while temporary static authentication is enabled.
- Password replacement is administrator-driven; no public forgot-password flow.

## Changelog

- 2026-12-07 - Clarified that temporary static authentication only permits the configured initial administrator.
- 2026-12-01 - Added complete Office user management.
