---
name: progress-tracking
description: Track and record feature progress in project markdown files after completing any feature or significant change. Use at the end of every task that adds, modifies, or fixes a feature — before considering the task done.
---

# Progress Tracking

**After finishing any feature or significant change, record it — this is part of "done", not an optional extra.**

## Files to Maintain

```
docs/progress/
├── PROGRESS.md          ← running log, newest entry on top
└── features/
    ├── rbac-role-permission.md
    ├── activity-log.md
    ├── soft-deletes.md
    ├── dynamic-primary-color.md
    └── <feature-slug>.md   ← one file per feature/module
```

If `docs/progress/` doesn't exist yet, create it on the first feature you complete — don't wait to be asked.

## 1. `PROGRESS.md` — Running Log (always update)

Append a new entry at the **top** of the log (most recent first) every time a feature/task is completed:

```markdown
# Project Progress Log

## 2026-08-11 — Kelola Role & Permission (RBAC base feature)
- Status: ✅ Done
- Summary: Implemented Role CRUD with permission sync, Spatie RBAC integration,
  PermissionSeeder entries (roles.view/create/update/delete), Feature tests
  covering guest/forbidden/allowed/validation/happy-path.
- Files touched: RoleController, RoleService, RolePolicy, StoreRoleRequest,
  UpdateRoleRequest, PermissionSeeder, RoleSeeder, Roles/Index.tsx,
  Roles/Create.tsx, Roles/Edit.tsx, RoleManagementTest.php
- Notes / follow-ups: none

## 2026-08-10 — Static login (temporary auth)
- Status: ✅ Done
- Summary: Login-only auth flow with hardcoded credentials, register/forgot-password
  routes removed, logs in via real User model for RBAC compatibility.
- Files touched: AuthController, LoginRequest, config/static_auth.php, UserSeeder,
  Auth/Login.tsx
- Notes / follow-ups: replace credential check with real Hash::check when real
  user management ships.
```

Each entry must include: date, feature name, status, one-paragraph summary, list of key files touched, and any follow-ups/known limitations. Keep entries concise — this is a log, not documentation.

## 2. Per-Feature File — `docs/progress/features/<feature-slug>.md`

For each distinct feature/module, maintain one file that reflects its **current state** (not a log — overwrite/update sections as the feature evolves):

```markdown
# Feature: Kelola Role & Permission

## Status
✅ Implemented — 2026-08-11

## Scope
- Role CRUD (list, create, update, delete)
- Assign/sync permissions to a role
- Guarded by Spatie Permission (`roles.*`) + RolePolicy

## Backend
- Controller: `app/Http/Controllers/RoleController.php`
- Service: `app/Services/RoleService.php`
- Policy: `app/Policies/RolePolicy.php`
- Requests: `StoreRoleRequest`, `UpdateRoleRequest`
- Permissions registered: `roles.view`, `roles.create`, `roles.update`, `roles.delete`

## Frontend
- Pages: `resources/js/Pages/Roles/{Index,Create,Edit}.tsx`
- Uses server-side DataTable (see `shadcn-datatable-server-side`)

## Tests
- `tests/Feature/Roles/RoleManagementTest.php` — guest/forbidden/allowed/validation/happy-path

## Known Limitations / TODO
- No bulk-delete yet.
- Deleting a role currently blocks if any user has it assigned (by design).

## Changelog
- 2026-08-11 — Initial implementation.
```

Update the "Known Limitations / TODO" and "Changelog" sections whenever the feature changes later — this file should always describe the *current* truth of the feature, so future work (by you or a teammate) doesn't need to re-discover context by reading all the code first.

## When to Write These

Write/update both files at the **end** of a task, after code is implemented and tests pass — this is the last step in the `laravel-feature` workflow, right after "Verify". Do not skip this step even for small fixes; for small fixes, a short entry in `PROGRESS.md` is enough (the per-feature file only needs updating if scope/behavior actually changed).

## Rules

- Never fabricate file lists or test coverage in the log — only record what was actually implemented/run in this task.
- Keep `PROGRESS.md` newest-first; don't reorder or rewrite old entries except to fix factual errors.
- One file per feature under `features/` — don't create a new file per PR/task for the same feature, update the existing one.
- Use real dates (ask/check the current date if unknown rather than guessing).
- Keep entries short and factual — this is for quick orientation, not a full changelog/commit history duplicate.
