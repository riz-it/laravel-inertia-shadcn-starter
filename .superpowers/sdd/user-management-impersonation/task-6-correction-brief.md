# Task 6 correction brief

Apply only the verified review corrections:

1. Format `resources/js/components/users/user-row-actions.tsx` with the
   project Prettier configuration.
2. Add a focused HTTP test to `tests/Feature/Users/ImpersonationTest.php`
   asserting that `POST /impersonation/stop` with no impersonation state is
   rejected safely (validation response) and does not authenticate a new user.

Run the focused impersonation/Gate tests, Node regression, Prettier, ESLint,
TypeScript, Pint, and PHPStan. Do not alter service behavior or unrelated
files.
