# SDD ledger — plan: docs/superpowers/plans/2026-08-14-user-management-impersonation.md

## Preflight ruling

Ruling: The repository has no .git metadata, so the official SDD workspace, task-brief, review-package, commit, and worktree commands cannot run. Use this plan-scoped ledger and explicit file inspections as the fallback; the cost if wrong is reduced diff provenance and no commit checkpoint, while source writes remain confined to the current workspace.

## Preflight task/interface scan

| Pair or task | Shared file/interface | Finding and ruling |
| --- | --- | --- |
| Task 1 -> Task 2 | User model, PermissionSeeder, UserManagementTest | Task 1 creates lifecycle/permission prerequisites consumed by the service/policy; no conflict. |
| Task 2 -> Task 3 | UserManagementService, UserPolicy, UpdateUserRolesRequest | Task 3 consumes the signatures defined by Task 2; controller must not duplicate business rules. |
| Task 3 -> Task 4 | User lifecycle fields and active-user behavior | Task 4 adds Gate callback checks against the lifecycle contract; no route conflict. |
| Task 3 -> Task 6 | UserController and user routes | Task 6 extends the controller/routes with impersonation; keep lifecycle methods unchanged. |
| Task 4 -> Task 6 | GateSsoService and GateSsoSession | Task 6 must preserve Task 4's unavailable-account and role-sync behavior while changing logout ownership. |
| Task 5 -> Task 7 | User types, user menu, app shell | Task 5 owns the user table/actions; Task 7 owns shared impersonation state and shell indicators. |
| Task 6 -> Task 7 | ImpersonationService session keys and summary | Task 7 consumes the exact service state contract; no token/session internals may be exposed. |
| Task 1 | Its own tests vs migration/model/seed changes | Tests assert concrete permission and lifecycle behavior implemented by the task. |
| Task 2 | Its own tests vs service/policy/request | Tests cover both local-role invariants and capability decisions specified by the task. |
| Task 3 | Its own HTTP tests vs controller/routes/middleware | Each endpoint and status transition has an HTTP assertion. |
| Task 4 | Its own Gate tests vs SSO service | Tests cover both rejected unavailable accounts and asesor cleanup/preservation. |
| Task 5 | Its own Node tests vs page/components/sidebar | Static assertions cover shared DataTable wiring and action contracts. |
| Task 6 | Its own impersonation tests vs service/routes/logout | Tests cover start, stop, target guards, mapping, and full logout. |
| Task 7 | Its own Node tests vs props/types/shells | Static assertions cover both Office and Student indicators. |
| Task 8 | Its own verification/docs | It consumes all prior outputs and does not change runtime behavior. |

## Task status

- Task 1: complete (4/4 focused tests passed; Pint and PHPStan passed; implementation review approved with no findings)
- Task 2: complete (17/17 focused tests passed; Pint and PHPStan passed; final review approved locally; Gate synchronization lock/invariant is a required Task 4 integration item)
- Task 3: complete (38 focused User/Gate tests passed; Pint and PHPStan passed; final review approved)
- Task 4: complete (44 focused Gate/User tests passed; Pint and PHPStan passed; final review approved)
- Task 5: complete (7 Node tests, ESLint, Prettier, TypeScript, Pint/PHPStan passed; final review approved)
- Task 6: complete (9 impersonation tests, 22 combined PHP tests, 7 Node tests, frontend/PHP static checks passed; final review approved)
- Task 7: complete (12 Node tests, TypeScript, ESLint, and Prettier passed; final review approved)
- Task 8: complete (final verification and progress documentation completed; PHP 202/202, focused Node 12/12, frontend checks/build passed; full Node 42/44 with two documented stale sidebar assertions; final review found no runtime or documentation contradiction after this ledger update)
