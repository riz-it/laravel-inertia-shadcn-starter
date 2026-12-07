---
name: shadcn-ui
description: Apply the project's shadcn/ui conventions for React and TypeScript interfaces. Use when creating or modifying UI components, forms, dialogs, tables, dropdowns, buttons, and other frontend interfaces.
---

# shadcn/ui

The project uses shadcn/ui components with React and TypeScript.

## Core Principle

Prefer existing shadcn/ui components before creating custom components.
The existing shadcn/starter-kit interface is the baseline. Preserve its default layout, spacing, sidebar/header behavior, component variants, and interaction patterns unless the user explicitly asks for a redesign.

Before creating a new component:
1. Inspect `resources/js/Components/ui`.
2. Check whether an existing shadcn component solves the problem.
3. Reuse and compose existing components.
4. Only create a new component when existing ones are insufficient.

## Component Location

```
resources/js/Components/
├── ui/                  ← shadcn primitives (button.tsx, input.tsx, dialog.tsx, table.tsx, form.tsx ...)
├── roles/                ← feature-specific (RoleForm.tsx, RoleTable.tsx, RoleDeleteDialog.tsx)
└── permissions/
```

Do not put business-specific components inside `ui`.

## Reuse Over Wrapping

Prefer `<Button>Save</Button>` over creating `<RoleSaveButton />` when the only purpose is styling. Create feature components only for meaningful reusable behavior.

## Composition Example

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>Edit</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit Role</DialogTitle>
    </DialogHeader>
    {/* form */}
  </DialogContent>
</Dialog>
```

## Styling

Use Tailwind + existing component variants, e.g. `<Button variant="destructive">Delete</Button>`. Use `cn()` for conditional classes.

## Preserve Existing UI

When modifying frontend code:
- Keep the existing shadcn default look and starter-kit structure intact.
- Keep the existing Office sidebar/app shell unless the user explicitly asks to replace it.
- Standard Office and Student resource pages must start from the existing padded content wrapper `<div className="flex flex-col gap-4 p-4">` or a verified sibling equivalent. `AppContent` does not provide page padding; preserve `p-4` on the page root.
- Do not rewrite pages into a new visual style just to fix routing, typing, auth, CRUD, validation, RBAC, or backend behavior.
- Do not replace existing shadcn primitives with custom markup for buttons, menus, dialogs, forms, tables, cards, sidebar, breadcrumbs, or dropdowns.
- If visual change is required, limit it to the exact requested element.

For project branding, change color tokens/CSS variables (`--primary`, `--primary-foreground`, etc.) instead of rewriting component layouts or class structures.

## Forms

Combine shadcn form components with Inertia's `useForm`.

```tsx
<FormField>
  <FormLabel>Name</FormLabel>
  <Input value={data.name} onChange={e => setData('name', e.target.value)} />
  <FormMessage>{errors.name}</FormMessage>
</FormField>
```

## Rich Text Fields

Use the shared Tiptap-based `RichTextEditor` component for fields that need formatted content. Keep the editor feature-aware through props, keep the editor itself outside `components/ui`, and use toolbar icons with tooltips for formatting actions. Rich text is stored as sanitized HTML; never trust or render unsanitized HTML from a request.

## Tables (CRUD pages)

```
Page
 ├── filters
 ├── actions
 └── table
      ├── columns
      ├── row actions
      └── pagination
```

Reuse one table implementation across features rather than rebuilding per resource.

## Simple CRUD Uses Modal Forms

Use this decision rule for new CRUD screens:

- A simple create/update form belongs in a controlled `Dialog` opened from the resource `Index` page. The create button lives in the table toolbar and each editable row opens the same feature-specific form in edit mode.
- A complex form belongs on a dedicated `Create`/`Edit` page. Use a page when the form has multiple sections, rich text, uploads, dependent fields, a long workflow, or needs a deep-linkable URL.
- Keep `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, and related primitives in `components/ui`; keep the resource form and dialog orchestration in the feature component directory.
- Use `AlertDialog` for destructive confirmations. Do not overload a regular form dialog with delete/force-delete confirmation behavior.
- Submit through Inertia `useForm` to the normal Laravel endpoint, show server validation errors inside the dialog, close on success, and preserve the current DataTable state where appropriate.

## Dialogs

Use `Dialog` for general modals, `AlertDialog` for destructive confirmations (e.g. deleting a Role, revoking a Permission).

## Loading / Notifications

Reuse existing `Skeleton`/button loading state and the project's existing toast implementation. Do not introduce a second notification library.

## TypeScript & Accessibility

Avoid `any`. Keep labels, accessible names, keyboard interaction, and focus management intact — do not replace accessible shadcn components with custom implementations unnecessarily.

## Do Not

- Install another UI library.
- Create custom buttons/dialogs when shadcn equivalents exist.
- Duplicate shadcn components.
- Redesign or simplify existing shadcn/starter-kit pages unless the user explicitly requests a redesign.
- Remove or replace the existing Office sidebar/header/app shell during unrelated feature work.
- Change spacing, typography scale, card/panel structure, or navigation style when the task only asks for routes, auth, CRUD, validation, RBAC, or backend behavior.
- Treat frontend permission checks as a security mechanism — backend Laravel authorization is mandatory regardless.
