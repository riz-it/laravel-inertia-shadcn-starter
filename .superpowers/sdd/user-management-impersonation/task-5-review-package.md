# Task 5 review package

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

The workspace has no Git metadata; inspect current files directly. Review:

- `app/Http/Controllers/Office/UserController.php`
- `resources/js/pages/office/users/index.tsx`
- `resources/js/pages/office/users/columns.tsx`
- `resources/js/components/users/user-role-dialog.tsx`
- `resources/js/components/users/user-row-actions.tsx`
- `resources/js/components/app-sidebar.tsx`
- `tests/Node/user-management-page.test.cjs`

Task 4 backend and generated route helpers are prerequisites. Do not modify
files.

Verify:

1. Office page uses the shared server-side DataTable and `DataTableState`,
   preserves query state through server router navigation, and has status/role
   filters;
2. controller serializes only the needed user row data, including Gate/local
   roles and policy-derived action booleans;
3. Gate roles are visibly read-only and role dialog submits only local role
   names with server validation errors;
4. lifecycle actions use shadcn confirmation/dialog patterns and correct
   generated routes; impersonation is not sent until Task 6 backend exists;
5. sidebar menu is Office Settings navigation gated by `users.view`;
6. UI uses semantic theme tokens, accessible labels, and no custom table
   replacement;
7. Node, ESLint, Prettier, and TypeScript checks are green.

Report Critical, Important, and Minor findings, or explicitly approve.
