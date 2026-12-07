---
name: laravel-review
description: Review Laravel code for maintainability, architecture violations, duplication, authorization/RBAC problems, missing permission seeder entries, missing tests, validation problems, and unnecessary complexity.
---

# Laravel Code Review

Review code against the project's architecture and conventions.

## Controllers
- Business logic present? → move to Service.
- Validation present? → move to Form Request.
- Duplicated/manual authorization checks instead of Policy/`can()`? → consolidate.
- Excessive dependencies or method size?

## Services
- HTTP dependencies (Request object) leaking in? → should receive plain arrays/DTO-free data.
- UI logic present?
- Duplicated business rules across services?
- Missing `DB::transaction()` for multi-model writes?

## Requests
- Validation living in controller instead?
- Duplicated rules that could be shared/extracted?

## Policies
- Duplicated RBAC checks that belong in a single Policy method?
- Missing ownership/resource-instance checks?
- Inconsistent authorization approach across resources?

## Spatie Permission / RBAC
- New protected resource added WITHOUT a matching entry in `database/seeders/PermissionSeeder.php`? → flag as incomplete.
- Permission naming inconsistent with `resource.action` convention?
- Hardcoded role-name checks (`if ($user->name === 'admin')`) instead of permission checks?
- Role assigned excessive permissions without justification?

## Tests
- New protected resource added WITHOUT a Feature test covering guest/forbidden/allowed/validation/happy-path? → flag as incomplete (see `laravel-rbac-feature`).
- Tests asserting implementation details instead of behavior?

## Auth
- Any registration/password-reset/email-verification route reintroduced? → flag, this project intentionally only has static login (see `laravel-auth-static`).

## App Areas (Office / Site)
- New controller placed loose in `app/Http/Controllers/` instead of under `Office/` or `Site/`? → flag.
- Office route missing `auth`/`permission:` middleware, or a Site route accidentally requiring auth without reason?
- Office page reusing `SiteLayout` or vice versa?
- A Service/Policy forked per area without a real difference in business rules? → flag as unnecessary duplication.

## Existing / Legacy Database Tables
- Does a migration alter the structure (columns/indexes/constraints) of a table that already existed before this project (shared/legacy DB), without explicit instruction to do so? → flag as a serious issue (see `laravel-existing-db-tables`).
- Is a model for a legacy table missing `$table`/`$primaryKey`/`$timestamps` adjustments matching the actual schema, rather than assuming Laravel defaults?
- Were project-wide defaults (soft deletes, standard timestamp columns) applied to a legacy table's schema? → flag.

## React / shadcn
- `any` types?
- Duplicated components that should reuse an existing shadcn primitive or feature component?
- Business logic living inside components?
- Frontend permission checks being relied on as the actual security boundary (they must only control visibility)?

## General
- Duplication?
- Unnecessary abstractions (interface/repository/DTO/use-case) with no current justification?
- Dead code?
- Unnecessary new dependencies?
- Unrelated changes bundled into the diff?

Prefer the smallest maintainable solution. Flag anything above explicitly rather than silently fixing large amounts of unrelated code.
