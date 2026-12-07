# Task 5 correction brief

Apply the verified review correction only:

- Update `UserController::availableRoles()` so the role options passed to the
  role dialog exclude the Gate-managed names `super-admin`, `student`, and
  `employee`, and exclude soft-deleted roles. The dialog must receive only
  local assignable roles; Gate roles remain displayed from each user's
  read-only `gate_roles` data.
- Update the static Node test if needed to lock this contract.

Do not change backend role invariants, routes, Gate SSO, or unrelated UI.
Run the scoped Node/ESLint/Prettier/TypeScript checks and the focused User
Management feature test.

The reviewer noted that the project currently has no AlertDialog primitive;
the existing feature Dialog confirmation pattern is acceptable for this
correction and should not trigger a new UI primitive unless it is already
available.
