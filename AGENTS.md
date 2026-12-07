# Project Development Guidelines

## Stack

This project uses:

- Laravel 13
- Inertia.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Spatie Laravel Permission
- PostgreSQL

## Architecture

The application follows a pragmatic architecture (NOT strict Clean Architecture).

Standard flow:

```
HTTP Request
    ↓
Form Request
    ↓
Controller
    ↓
Service
    ↓
Model
    ↓
Database
```

Authorization flow:

```
Controller
    ↓
Policy (resource-level)
    ↓
Spatie Permission (RBAC)
```

## App Structure — Office vs Site

This application has two distinct sides that must stay separated at the controller/route/page/layout level:

- **Office** — internal backoffice, authenticated, RBAC-protected (Kelola Role, Kelola Permission, and future internal features).
- **Site** — public-facing landing page / client-facing pages, not authenticated by default.

Always decide which area a new feature belongs to before implementing it. See `laravel-app-areas` skill before creating any new controller, route, or Inertia page.

## Existing / Legacy Database Tables

This project's database may be shared/connected with another, already-existing application. Some tables may already exist and were **not created by this project**.

- New tables introduced by a new feature: follow every convention as usual (migration, soft delete, etc.).
- Pre-existing/legacy tables: **never alter their structure** (no adding/dropping/renaming columns, no new indexes/constraints) unless the user explicitly asks for that specific change. See `laravel-existing-db-tables` skill before writing any migration or touching a model tied to a table you didn't create in this project.

## Base Features (already implemented — do not rebuild from scratch)

This project ships with these base modules:

1. **Authentication** — login only, no registration.
   - Login is currently STATIC/HARDCODED credentials (temporary, will be replaced by real user auth later).
   - Do NOT create a registration flow.
   - Do NOT create password reset / forgot password unless explicitly requested.
   - See `laravel-auth-static` skill before touching anything auth-related.

2. **RBAC (Role & Permission Management)**
   - Manage Roles (CRUD)
   - Manage Permissions (CRUD / assign to roles)
   - Built on Spatie Laravel Permission.
   - See `laravel-rbac-feature` skill before touching roles/permissions code.

## Cross-Cutting Conventions (apply to every relevant feature, not just the base features)

- **Activity logging**: every business model logs create/update/delete/restore via `spatie/laravel-activitylog` (`LogsActivity` trait), and meaningful service actions log explicitly via `activity()->log(...)`. See `laravel-activity-log`.
- **Soft deletes**: business resources are soft-deleted by default, with separate permissioned restore/force-delete actions. See `laravel-soft-deletes`.
- **Dynamic primary color**: the app's primary brand color is configurable at runtime via CSS variables (shadcn theming), never hardcoded Tailwind colors for primary UI. See `theming-dynamic-color`.
- **Server-side DataTable**: any page listing rows from a database table uses the shared shadcn + TanStack Table component with pagination/sorting/filtering done on the backend — never client-side. See `shadcn-datatable-server-side`.
- **Progress tracking**: after finishing any feature, log it in `docs/progress/PROGRESS.md` and update `docs/progress/features/<feature-slug>.md`. See `progress-tracking`. This is part of "done".
- **App area (Office vs Site)**: every controller, route, Inertia page, and layout belongs to either the internal Office area or the public Site area — never mixed loosely. See `laravel-app-areas`.
- **Legacy/existing database tables**: never alter the structure of a table that already existed before this project (e.g. shared/connected DB from another app) unless explicitly asked. See `laravel-existing-db-tables`.
- **PHP quality**: every new or modified Laravel feature must apply `laravel-psr12-phpstan-max`. Follow PSR-12, use accurate types and safe narrowing for external input, target the highest PHPStan level supported by the installed tooling (level 10 when supported), and run Pint, static analysis, and relevant tests when the local dependencies are available. Never claim a check passed unless it was run.

## General Rules

1. Inspect existing code before creating new files.
2. Follow existing project conventions.
3. Prefer Laravel built-in functionality.
4. Do not introduce new packages unless explicitly requested.
5. Do not put business logic inside controllers.
6. Do not put validation logic inside controllers.
7. Do not put authorization logic inside controllers.
8. Keep services focused on business operations.
9. Use Form Requests for HTTP validation.
10. Use Policies for resource-level authorization.
11. Use Spatie Permission for roles and permissions (RBAC).
12. Use Inertia for server-driven page navigation.
13. Keep React components focused and reusable.
14. Do not create unnecessary abstractions.
15. Do not modify unrelated files.
16. Run relevant tests after changes.
17. **Every new feature that introduces a protected resource must ship with a permission seeder entry and a Feature test** covering authorization (see `laravel-feature`).

## Avoid Overengineering

Do not introduce abstractions only because the project has layers.

Before creating a new:
- interface
- repository
- DTO
- action / use case
- helper
- trait
- service

check whether the abstraction solves a real, current problem.

Prefer: simple and maintainable.
Avoid: architecturally complex but unnecessary.

## Frontend UI

The project uses Inertia.js + React + TypeScript + Tailwind + shadcn/ui.

Rules:
- Reuse existing shadcn components.
- Do not introduce another UI library.
- Check `resources/js/Components/ui` before creating UI components.
- Keep shadcn primitives generic.
- Keep feature-specific components outside `ui`.
- Keep business logic out of UI components.
- Laravel is the source of truth for authorization and validation.

## Code Quality

Prefer:
- small classes
- explicit dependencies
- descriptive names
- single responsibility
- reusable services
- typed PHP
- typed TypeScript
- focused tests

Avoid:
- fat controllers
- fat React pages
- duplicated business logic
- unnecessary repositories
- unnecessary interfaces
- unnecessary DTOs
- unnecessary packages
