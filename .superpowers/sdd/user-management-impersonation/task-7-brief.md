# Task 7 brief — shared impersonation state and shell indicators

Plan: `docs/superpowers/plans/2026-08-14-user-management-impersonation.md`

Use the project Inertia React and shadcn/ui conventions. The workspace has no
Git metadata; work directly in the current workspace. This task is shared UI
state only and must not change impersonation service/session semantics.

## Files in scope

- Test: `tests/Node/user-management-page.test.cjs`
- Modify: `app/Http/Middleware/HandleInertiaRequests.php`
- Modify: `resources/js/types/auth.ts`
- Create: `resources/js/components/impersonation-banner.tsx`
- Modify: `resources/js/components/user-menu-content.tsx`
- Modify: `resources/js/layouts/app/app-sidebar-layout.tsx`
- Modify: `resources/js/layouts/student-layout.tsx`

Do not expose Gate IDs, access/ID tokens, raw session IDs, passwords, or raw
session objects in the Inertia props. Do not change routes or backend service
logic.

## Shared contract

Export these types from `resources/js/types/auth.ts`:

```ts
export type ImpersonationSummary = {
    id: number;
    name: string;
    email: string;
};

export type ImpersonationState = {
    active: boolean;
    original: ImpersonationSummary | null;
    target: ImpersonationSummary | null;
};
```

Extend `Auth` with `impersonation: ImpersonationState`. Extend `User` with
optional `suspended_at`, `deleted_at`, and `roles` fields needed by existing
shell/table types while preserving its index signature.

## Inertia shared prop

Update `HandleInertiaRequests::share()` to resolve the existing
`ImpersonationService` and share:

```php
'auth' => [
    'user' => $request->user(),
    'impersonation' => [
        'active' => bool,
        'original' => ['id', 'name', 'email']|null,
        'target' => ['id', 'name', 'email']|null,
    ],
],
```

Only include the three summary fields. When inactive, use `active: false` and
null summaries. Keep existing permissions/theme/sidebar props unchanged.

## Banner and placements

Create `resources/js/components/impersonation-banner.tsx`:

- use `usePage`/typed props or an explicit typed prop;
- render nothing unless `auth.impersonation.active` and target exist;
- use a compact formal semantic-token style (no hardcoded brand colors);
- identify the current target and original account clearly;
- provide an accessible `Kembali ke akun utama` action as an Inertia POST
  `Link` to `impersonation.stop`, preserving mobile-navigation cleanup.

Render the same banner in both `AppSidebarLayout` and `StudentLayout`, so an
impersonated student cannot hide the exit action by changing shell. Add a
matching POST stop action in `UserMenuContent` when the shared state is active.
Do not duplicate session logic in these components.

## Tests and checks

Write failing static Node assertions first, then implement. Assert:

1. `HandleInertiaRequests` shares `auth.impersonation` and no tokens/session
   fields;
2. both Office and Student layouts render `ImpersonationBanner`;
3. banner posts to `impersonation.stop`;
4. UserMenuContent exposes the same stop action when active;
5. `auth.ts` exports the typed impersonation structure.

Run:

```text
node --test tests/Node/user-management-page.test.cjs
npm run types:check
npm run lint:check
npx prettier --check resources/js/components/impersonation-banner.tsx resources/js/components/user-menu-content.tsx resources/js/layouts/app/app-sidebar-layout.tsx resources/js/layouts/student-layout.tsx resources/js/types/auth.ts tests/Node/user-management-page.test.cjs
```

Do not claim completion if any focused check fails.
