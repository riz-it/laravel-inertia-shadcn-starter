# Task 5 brief — Office Kelola User DataTable

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

Use the project skills for Inertia React, shadcn/ui, server-side DataTable,
and dynamic theming. The repository has no Git metadata; work directly in the
current workspace. This is an Office feature only.

## Files in scope

- Test: `tests/Node/user-management-page.test.cjs`
- Create: `resources/js/pages/office/users/index.tsx`
- Create: `resources/js/pages/office/users/columns.tsx`
- Create: `resources/js/components/users/user-role-dialog.tsx`
- Create: `resources/js/components/users/user-row-actions.tsx`
- Modify: `resources/js/components/app-sidebar.tsx`
- Modify `app/Http/Controllers/Office/UserController.php` only as needed to
  serialize the documented row action booleans and role arrays for the page.

Do not touch Site navigation, Gate SSO, lifecycle backend behavior, or
impersonation backend routes. The impersonation action may reference the
planned route name for Task 6, but it must not invent backend authorization.

## Page contract

The page receives a paginator, DataTable filters, and non-trashed role options.
Each `UserRow` should expose:

```text
id, name, email, username,
gate_roles: string[], local_roles: string[],
suspended_at, deleted_at, created_at,
can_assign_roles, can_suspend, can_resume, can_delete,
can_restore, can_force_delete, can_impersonate: boolean
```

If the controller serializes action booleans, compute them with Laravel
authorization/policy and target status; React visibility is only a usability
hint and never a security boundary. Gate-managed roles are read-only.

## Required UI behavior

### Page and table

- Use `<Head>` and the standard Office root wrapper
  `<div className="flex flex-col gap-4 p-4">`.
- Use the shared `DataTable` from `@/components/data-table/data-table` and
  `DataTableState`; do not build a second table implementation.
- Keep pagination, sorting, search, `per_page`, `role`, and `status` on the
  server by calling the generated `office.users.index` route with
  `router.get(..., { preserveState: true, replace: true })`.
- Let the shared table debounce search. Add Select toolbar filters for status
  (`active`, `suspended`, `trashed`, `all`) and local role.
- Render Gate roles as disabled/read-only compact badges, local roles as
  separate badges, and distinguish active/suspended/trashed status using
  semantic shadcn variants. Do not hardcode brand colors; use semantic tokens.
- Keep the page type-safe and only pass props needed by this screen.

### Role dialog

- Create a feature component using the existing shadcn `Dialog`, `Checkbox`,
  `Badge`, `Button`, and form primitives.
- Show Gate-managed roles as disabled/read-only badges or checkboxes.
- Submit only local role names (`roles: string[]`) to
  `office.users.roles.update` using Inertia form/router behavior.
- Display server validation errors, including the asesor/employee error, and
  close only after a successful response.

### Row actions

- Create a feature component using the existing shadcn dropdown/dialog
  patterns. Use confirmation dialogs for suspend, resume, soft delete,
  restore, force delete, and impersonation.
- Show/hide actions from server-provided booleans and account state.
- Reference the lifecycle route helpers for suspend/resume/delete/restore/
  force-delete and the planned `office.users.impersonate` route for the
  future impersonation action. Do not send a request unless its action is
  visible/allowed.
- Keep destructive copy clear and distinguish suspend from soft-delete.

### Navigation

Add `Kelola User` to the existing Settings navigation in
`app-sidebar.tsx`, gated by `users.view`, using the generated
`@/routes/office/users` index helper. Do not move or redesign the sidebar.

## Tests and checks

Write failing static Node tests first, then implement. Assert:

1. sidebar imports the users index helper and gates it by `users.view`;
2. page imports/uses shared `DataTable` and `DataTableState`;
3. page routes state through `router.get` with preserve/replace;
4. Gate roles are read-only badges;
5. role dialog submits only local role names;
6. row actions reference all lifecycle and impersonation route names.

Run:

```text
node --test tests/Node/user-management-page.test.cjs
npx eslint resources/js/pages/office/users resources/js/components/users resources/js/components/app-sidebar.tsx tests/Node/user-management-page.test.cjs
npx prettier --check resources/js/pages/office/users resources/js/components/users resources/js/components/app-sidebar.tsx tests/Node/user-management-page.test.cjs
npm run types:check
```

Do not claim completion if the Node test, ESLint, Prettier, or TypeScript
check is not green.
