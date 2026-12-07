---
name: inertia-react
description: Apply the project's Inertia.js React TypeScript conventions. Use when creating or modifying Inertia pages, forms, layouts, navigation, and React components.
---

# Inertia React

The frontend uses Inertia.js + React + TypeScript.

## Architecture

Laravel remains responsible for: routing, authorization, validation, business logic, data loading.
React is responsible for: presentation, interaction, local UI state.

## Pages

```
resources/js/Pages/
├── Auth/
│   └── Login.tsx
├── Roles/
│   ├── Index.tsx
│   ├── Create.tsx
│   └── Edit.tsx
├── Permissions/
│   └── Index.tsx
```

Avoid putting reusable components directly inside pages.
Preserve the existing starter-kit/shadcn page structure when editing pages. Do not replace a default page or layout with a custom design unless the user explicitly asks for a redesign.

## CRUD Surface Decision

Decide the form surface before creating routes or Inertia pages:

- **Simple CRUD**: keep the `Index` page as the primary screen and open create/edit forms in a controlled shadcn `Dialog`. Put the feature-specific form beside the feature components, not inside `ui`. Do not create separate `Create`/`Edit` pages or GET routes for a form that is short, single-purpose, and easy to complete without page navigation.
- **Complex form**: use dedicated `Create`/`Edit` pages when the form has multiple sections, rich text, uploads, dependent fields, a long workflow, or needs a shareable/deep-linkable URL.

For a modal-based simple CRUD flow, the index page owns dialog state, the toolbar opens the create dialog, row actions open the edit dialog, and the existing Inertia mutation route is submitted from the form. Close the dialog after a successful server response and keep Laravel validation errors inside the dialog. Modal state is a presentation concern; authorization, validation, services, and policies remain on the backend.

## Components

```
resources/js/Components/
├── ui/          ← shadcn primitives
├── roles/
└── permissions/
```

## Forms

Use Inertia's `useForm` for submission and error state. Do not duplicate Laravel validation rules in React — Laravel is the source of truth. Display server validation errors via the form's `errors` object.

## Authorization in the UI

Frontend permission checks are only for UI visibility (hide/show buttons), never a security boundary:

```tsx
{permissions.includes('roles.create') && <CreateRoleButton />}
```

Backend authorization (Policy + Spatie Permission) must always enforce the real check.

## TypeScript

Prefer explicit prop types.

```tsx
interface Props {
    roles: Role[];
    permissions: Permission[];
}

export default function Index({ roles, permissions }: Props) {}
```

Avoid `any`.

## Page Responsibility

Pages coordinate UI, not business logic. Extract reusable behavior into components/hooks when it improves readability or reuse — not preemptively.
When fixing route imports, auth redirects, typing, or data loading, keep the rendered UI visually equivalent to the existing page. Route fixes must not become layout rewrites.

## Existing Layouts

Office pages must keep the existing application shell/sidebar/header pattern. Site/public pages must keep their current starter-kit look. Only change layout/navigation when the task itself is specifically about layout or navigation design.

## Existing Office/Student shell, sidebar, and spacing

- Treat `resources/js/components/app-sidebar.tsx`, `resources/js/components/student-sidebar.tsx`, and `resources/js/components/nav-main.tsx` as the source of truth for authenticated navigation.
- Follow the current hierarchy in `app-sidebar.tsx`: `Pengajuan RPL` is intentionally a top-level leaf, while `Referensi Data` owns the SIAKAD and Data RPL reference groups. Keep new links at the semantic level of their sibling resources; do not move them solely to reuse a sidebar wrapper.
- Reuse the existing Office/Student page wrapper and sibling spacing classes; do not remove horizontal padding or add arbitrary full-width wrappers as part of a normal feature.
- Every new standard Office or Student page must use `<div className="flex flex-col gap-4 p-4">` or a verified equivalent from a sibling page. `AppContent` does not provide page padding; the page root must include `p-4`.
- For staged workflows, use a visible progress bar/step indicator with completed and current states. A plain `status` text is not a substitute for the requested progress presentation.

## Data

Only pass data from Laravel that the page actually needs (use Inertia partial props / API Resources), not entire models with unrelated relations.
