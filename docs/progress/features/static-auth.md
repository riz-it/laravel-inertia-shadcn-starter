# Feature: Static authentication

## Status

Implemented — 2026-12-07

## Scope

- Login validates `INITIAL_ADMIN_USERNAME` and `INITIAL_ADMIN_PASSWORD` from environment configuration.
- Successful login uses the real seeded administrator `User` model so Spatie roles and permissions remain available.
- Only active, non-deleted initial administrator accounts can log in.
- Login and logout actions are recorded through the activity log.
- Registration, forgot-password, password reset, email verification, and social login routes are not exposed.

## Tests

- `tests/Feature/Auth/AuthenticationTest.php`
- `tests/Node/auth-login.test.cjs`

## Known limitations

- Authentication is intentionally temporary and only accepts the configured initial administrator.

## Changelog

- 2026-12-07 — Restored the starter's static authentication convention after removing clone-specific database login behavior.
