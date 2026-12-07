# Project Progress Log

## 2026-12-07 — Deployment environment examples

- Status: ✅ Done
- Summary: Separated local and deployment environment examples. The application-level example remains suitable for local SQLite development, while the root Docker example now uses production-safe defaults, PostgreSQL connection placeholders, HTTPS session settings, and replaceable administrator secrets.
- Files touched: root `.env.example`, `src/.env.example`, and `README.md`.
- Notes / follow-ups: Production operators must supply a generated `APP_KEY`, reachable PostgreSQL host, public HTTPS URL, and strong database/admin credentials.

## 2026-12-07 — Starter template cleanup

- Status: ✅ Done
- Summary: Removed the Payment Hub domain, provider integrations, payment API, reconciliation, bespoke deployment references, and stale generated assets. Retained dashboard, Site/Office shells, authentication, user/role/permission RBAC, activity logs, profile/appearance/theme settings, and shared server-side DataTable primitives. Renamed the application to Starter and restored port 8000.
- Files touched: application routes, dashboard and landing pages, navigation and auth layout, permission/role seeders, environment examples, Docker configuration, tests, dependency manifests, and `docs/progress`.
- Notes / follow-ups: Replace the temporary initial-admin authentication behavior when implementing production authentication.
