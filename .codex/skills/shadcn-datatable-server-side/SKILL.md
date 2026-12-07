---
name: shadcn-datatable-server-side
description: Apply the project's server-side DataTable convention (shadcn/ui + TanStack Table, paginated/sorted/filtered on the backend) whenever a feature or page needs to display a table of records. Use for any Index/list page backed by a database table.
---

# Server-Side DataTable (shadcn/ui)

**Every list/index page that displays tabular data from the database must use this server-side DataTable pattern.** Do not fetch all rows and paginate/sort/filter client-side — always push pagination, sorting, filtering, and search down to the backend query.

## Why Server-Side

Tables can grow (students, activity logs, users, etc.). Loading entire datasets into the browser doesn't scale and defeats Inertia's server-driven model. The backend must only ever send the current page's rows.

## Backend

Controller accepts query params for page/sort/filter/search and returns a paginator via Inertia:

```php
public function index(Request $request): Response
{
    $this->authorize('viewAny', Student::class);

    $students = Student::query()
        ->when($request->string('search')->toString(), function ($query, $search) {
            $query->where('name', 'like', "%{$search}%");
        })
        ->when($request->string('sort')->toString(), function ($query, $sort) use ($request) {
            $direction = $request->string('direction', 'asc')->toString();
            $query->orderBy($sort, $direction);
        }, fn ($query) => $query->latest())
        ->paginate($request->integer('per_page', 15))
        ->withQueryString();

    return Inertia::render('Students/Index', [
        'students' => $students,
        'filters' => $request->only(['search', 'sort', 'direction', 'per_page']),
    ]);
}
```

Rules:
- Always `withQueryString()` so pagination links preserve filters.
- Validate/whitelist sortable columns server-side (`in:name,created_at,...`) — never interpolate an arbitrary column name from the request directly into `orderBy()`.
- Keep this query logic in the Controller only if trivial; move into the Service if it grows complex (search across relations, aggregate columns, etc.) per `laravel-service-layer`.
- Default `per_page` to a sane value (15–25); cap the maximum accepted (`per_page` clamp to e.g. 100) to prevent abuse.

## Frontend

Use TanStack Table (`@tanstack/react-table`) driving shadcn's `Table` primitives, with **server** as the pagination/sorting model (`manualPagination: true`, `manualSorting: true`, `manualFiltering: true`) — the table itself never re-sorts/re-slices data client-side.

```
resources/js/Components/data-table/
├── DataTable.tsx           ← generic wrapper (columns, data, pageCount, onStateChange)
├── DataTablePagination.tsx
├── DataTableToolbar.tsx    ← search input, column filters
└── DataTableColumnHeader.tsx  ← sortable header button
```

Build this **once** as a generic, reusable component set. Every feature's Index page composes it with its own column definitions — do not hand-roll a new table implementation per resource.

```tsx
// resources/js/Pages/Students/Index.tsx
import { DataTable } from '@/Components/data-table/DataTable';
import { columns } from './columns';
import { router } from '@inertiajs/react';

export default function Index({ students, filters }: Props) {
    return (
        <DataTable
            columns={columns}
            data={students.data}
            pageCount={students.last_page}
            rowCount={students.total}
            initialState={filters}
            onStateChange={(state) => {
                router.get(route('students.index'), state, {
                    preserveState: true,
                    replace: true,
                });
            }}
        />
    );
}
```

Debounce the search input (e.g. 300–400ms) before triggering `router.get` to avoid a request per keystroke.

## Column Definitions

```tsx
// resources/js/Pages/Students/columns.tsx
export const columns: ColumnDef<Student>[] = [
    {
        accessorKey: 'name',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    },
    {
        accessorKey: 'created_at',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
    },
    {
        id: 'actions',
        cell: ({ row }) => <StudentRowActions student={row.original} />,
    },
];
```

## Trashed/Soft-Delete Filter (when combined with `laravel-soft-deletes`)

Add a status filter (`active` | `trashed` | `all`) in the toolbar rather than a separate page:

```php
$students = Student::query()
    ->when($request->string('status') === 'trashed', fn ($q) => $q->onlyTrashed())
    ->when($request->string('status') === 'all', fn ($q) => $q->withTrashed())
    // default: only non-trashed
```

## Do Not

- Do not fetch all records and paginate/sort/filter in the browser.
- Do not build a bespoke table markup per feature — reuse the shared `data-table` component set.
- Do not allow an unvalidated `sort` query param to be interpolated directly into a raw SQL/`orderBy` string.
- Do not skip debouncing search input.
