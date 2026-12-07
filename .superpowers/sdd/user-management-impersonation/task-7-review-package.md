# Task 7 review package

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; inspect current files directly. Review:

- `app/Http/Middleware/HandleInertiaRequests.php`
- `resources/js/types/auth.ts`
- `resources/js/components/impersonation-banner.tsx`
- `resources/js/components/user-menu-content.tsx`
- `resources/js/layouts/app/app-sidebar-layout.tsx`
- `resources/js/layouts/student-layout.tsx`
- `tests/Node/user-management-page.test.cjs`

Task 6 service/route contract is the source of truth. Do not modify files.

Verify:

1. shared `auth.impersonation` is always typed/shape-safe and contains only
   id/name/email summaries; no tokens, Gate IDs, raw sessions, or passwords;
2. `Auth`, `ImpersonationState`, and lifecycle user fields are exported and
   TypeScript-compatible with global Inertia props;
3. banner is compact, accessible, semantic-token based, renders only while
   active, and posts to `impersonation.stop` with mobile cleanup;
4. Office and Student shells both render it;
5. UserMenuContent exposes the same stop action without duplicating session
   logic or changing logout/profile behavior;
6. focused Node, TypeScript, ESLint, and Prettier checks are green.

Report Critical, Important, and Minor findings, or explicitly approve.
