---
name: laravel-feature
description: Implement complete Laravel Inertia React features following the project's architecture, validation, authorization, service, RBAC, permission seeder, testing, and frontend conventions. Use whenever a new feature or resource is requested.
---

# Feature Development Workflow

Follow this workflow for any new feature/resource (e.g. "buat fitur CRUD mahasiswa").

## Step 1 â€” Inspect

Before creating files, inspect: related models, existing controllers, Form Requests, Policies, Services, routes, related Inertia pages, existing tests, and `database/seeders/PermissionSeeder.php`. Also check whether the resource's table already exists in the database (legacy/shared DB) or needs to be created fresh â€” see `laravel-existing-db-tables`.

Do not assume the project structure â€” check it.

## Step 2 â€” Define the Feature

Identify: resource name, actions (view/create/update/delete/custom), validation requirements, required permissions, UI pages, relationships, and **which app area it belongs to** â€” Office (internal/backoffice) or Site (public-facing) â€” see `laravel-app-areas`. If unclear, ask the user rather than guessing.

## Step 3 â€” Backend

Implement in this order:
1. Migration (if required â€” skip/adapt if the table already exists as a legacy table, see `laravel-existing-db-tables`; never alter a pre-existing table's structure without explicit confirmation)
2. Model
3. Form Request(s)
4. Policy
5. Service
6. Controller (placed under `Office/` or `Site/` per `laravel-app-areas`)
7. Routes (grouped in `routes/web.php` using standard Laravel `prefix`/`name`/`middleware` groups, with `permission:` middleware or Policy authorization for Office routes)

Follow `laravel-architecture`, `laravel-service-layer`, `laravel-validation`, `laravel-authorization`, `laravel-app-areas`.

## Step 4 â€” RBAC (mandatory, not optional)

1. Add the resource's permission strings to `database/seeders/PermissionSeeder.php`:
   ```php
   'students' => ['view', 'create', 'update', 'delete'],
   ```
2. Re-run `php artisan db:seed --class=PermissionSeeder`.
3. Reference these exact permission strings in the Policy and/or route middleware.
4. If a role should have access by default, update `database/seeders/RoleSeeder.php` too.

See `laravel-rbac-feature` for the full convention. **A feature is not complete until its permissions exist in the seeder.**

## Step 4b â€” Cross-cutting Conventions (apply when relevant)

Check whether the resource needs any of these â€” they are project-wide defaults, not optional extras to remember on request:

- **Soft deletes**: if the resource is a normal business record (not a log/pivot table), it should use `SoftDeletes` with restore/force-delete actions and permissions. See `laravel-soft-deletes`.
- **Activity logging**: the model should log create/update/delete/restore via `LogsActivity`, and any non-trivial service action should call `activity()->log(...)` explicitly. See `laravel-activity-log`.
- **Primary color theming**: if the feature renders new primary-colored UI (buttons, badges, highlights), use `bg-primary`/`text-primary`/etc., never a hardcoded hex/Tailwind color. See `theming-dynamic-color`.

## Step 5 â€” Frontend

Create only the required Inertia pages (`Index`, `Create`, `Edit` as needed) under the project's actual Office/Site page path convention depending on the area decided in Step 2 (see `laravel-app-areas`), using the matching layout (`OfficeLayout`/`SiteLayout`). Reuse existing shadcn components (`shadcn-ui`) and existing table/dialog/form patterns (`inertia-react`).
Preserve the existing default shadcn/starter-kit UI, including the Office sidebar/app shell. Do not redesign existing pages or replace the default layout while implementing a business feature. If styling is required, prefer theme tokens and semantic classes (`bg-primary`, `text-primary`, etc.) over changing structure.

### Existing Office/Student shell and spacing pattern

- Before adding an Office navigation item, inspect `resources/js/components/app-sidebar.tsx` and `resources/js/components/nav-main.tsx`.
- Follow the existing semantic hierarchy in `app-sidebar.tsx`: `Pengajuan RPL` is a top-level Office menu, while `Referensi Data` contains the SIAKAD and Data RPL reference groups. For new resources, use the group that semantically owns the resource; do not move a route between levels merely for convenience.
- Gate visibility with the existing shared `permissions` prop. Do not create a one-off sidebar implementation.
- Keep Office and Student pages inside their existing authenticated shell and sibling page wrapper/spacing. Do not remove standard horizontal padding or introduce arbitrary full-width wrappers unless the task explicitly changes the layout.
- Every new standard Office or Student page must use the established content wrapper `<div className="flex flex-col gap-4 p-4">` (or a verified sibling equivalent). `AppContent` does not provide page padding, so do not omit `p-4`.
- If a workflow has stages, expose its current and completed stages as a visible progress indicator consistent with the existing feature flow; do not reduce the workflow to a plain status label.

Choose the CRUD form surface before creating frontend files:

- **Simple CRUD**: create only the `Index` page plus a feature-specific form/dialog component. Create and edit are controlled `Dialog` states on the index page; do not add separate `Create`/`Edit` pages or GET routes.
- **Complex form**: create dedicated `Create`/`Edit` pages when the form has multiple sections, rich text, uploads, dependent fields, a long workflow, or needs a deep-linkable URL.

In both cases, use the same protected store/update routes, Form Requests, Policies, and Services. The modal choice changes only the presentation surface, not backend authorization or validation.

For rich text fields, reuse the shared Tiptap editor and sanitize the submitted HTML in the backend service before persistence. Define the allowed tags and attributes explicitly, validate that the resulting text is not empty, and render only sanitized HTML on public pages.

**If the page displays a list of records from a database table, it must use the project's server-side DataTable** (pagination/sorting/filtering done on the backend) â€” see `shadcn-datatable-server-side`. Do not build a one-off client-side table.

Do not duplicate UI components that already exist.

## Step 6 â€” Tests (mandatory, not optional)

Add a Feature test file `tests/Feature/<Resource>/<Resource>ManagementTest.php` following the standard authorization pattern from `laravel-rbac-feature`:

1. Guest is redirected to login.
2. Authenticated user without the permission gets 403.
3. Authenticated user with the permission succeeds.
4. Invalid input produces validation errors.
5. Happy-path create/update/delete works and persists correctly.

## Step 7 â€” Verify

Run:
```
php artisan test
```
and any project-specific frontend checks (typecheck/lint/build) if configured.

Do not claim a feature works unless the relevant checks have been run, or explicitly state the limitation if they could not be run.

## Step 8 â€” Track Progress (mandatory, not optional)

Once the feature is implemented and verified, record it per `progress-tracking`:
1. Add a new top entry to `docs/progress/PROGRESS.md`.
2. Create or update `docs/progress/features/<feature-slug>.md` with current scope, files, tests, and known limitations.

A feature is not considered finished until this step is done.

## Minimal Change Principle

Modify the smallest number of files required. Do not refactor unrelated code while implementing a feature. Do not introduce a new architecture pattern (repository/DTO/use-case) unless the task explicitly requires it.

## Feature Checklist (quick reference)

- [ ] App area decided â€” Office or Site (`laravel-app-areas`)
- [ ] Table is new (create migration normally) or legacy/existing (do not alter its structure â€” `laravel-existing-db-tables`)
- [ ] Migration / Model (with `SoftDeletes` if applicable and if the table is project-owned)
- [ ] Form Request(s)
- [ ] Policy
- [ ] Service
- [ ] Controller under `Office/` or `Site/` + routes grouped in `routes/web.php` (permission-guarded for Office, incl. restore/force-delete routes if soft-deleted)
- [ ] Activity logging (`LogsActivity` on model + explicit `activity()->log()` in service where relevant)
- [ ] Permission entries added to `PermissionSeeder` (incl. restore/force-delete if applicable) â€” Office features only
- [ ] Role mapping updated in `RoleSeeder` if needed
- [ ] Inertia pages under `Office/` or `Site/` (reusing shadcn components, server-side DataTable for lists, correct layout)
- [ ] CRUD surface chosen: simple forms use an index-owned modal; complex forms use dedicated create/edit pages
- [ ] Rich text fields use the shared editor and server-side HTML sanitization when applicable
- [ ] Existing shadcn/starter-kit layout preserved; Office sidebar/app shell not replaced unless explicitly requested
- [ ] Primary-color UI uses `bg-primary`/`text-primary`, not hardcoded colors
- [ ] Feature test covering guest/forbidden/allowed/validation/happy-path
- [ ] `php artisan test` passes
- [ ] Progress recorded in `docs/progress/PROGRESS.md` + `docs/progress/features/<feature-slug>.md`

