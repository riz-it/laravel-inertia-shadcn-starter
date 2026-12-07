---
name: laravel-soft-deletes
description: Apply the project's soft delete conventions. Use whenever creating a new model/migration for a business resource, implementing delete/restore/force-delete actions, or building an index page that must exclude or surface trashed records.
---

# Soft Deletes

Business resources in this project are soft-deleted by default (Role, Permission-holding entities, and any future domain resource), not hard-deleted — unless a resource is explicitly stated to be hard-delete-only (e.g. activity logs, which are never user-deletable at all — see `laravel-activity-log`).

## Migration

```php
Schema::table('students', function (Blueprint $table) {
    $table->softDeletes();
});
```

Or on create:

```php
Schema::create('students', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->timestamps();
    $table->softDeletes();
});
```

## Model

```php
use Illuminate\Database\Eloquent\SoftDeletes;

final class Student extends Model
{
    use SoftDeletes;
}
```

## Service Layer

```php
final class StudentService
{
    public function delete(Student $student): void
    {
        $student->delete(); // soft delete
    }

    public function restore(Student $student): void
    {
        $student->restore();
    }

    public function forceDelete(Student $student): void
    {
        $student->forceDelete();
    }
}
```

Combine with `laravel-activity-log` — deletion/restore should be captured by the model's activity log automatically (Spatie's `LogsActivity` picks up `deleted`/`restored` events).

## Controller / Routes

Standard resource routes handle soft delete via `DELETE`. Add explicit routes for restore and force-delete since they aren't part of default resourceful routing:

```php
Route::delete('students/{student}', [StudentController::class, 'destroy'])
    ->name('students.destroy');

Route::patch('students/{student}/restore', [StudentController::class, 'restore'])
    ->name('students.restore')
    ->withTrashed();

Route::delete('students/{student}/force', [StudentController::class, 'forceDelete'])
    ->name('students.force-delete')
    ->withTrashed();
```

`withTrashed()` on route model binding is required, otherwise Laravel 404s on a soft-deleted record.

## Authorization

Restoring and force-deleting are separate, more sensitive actions — give them their own permissions and Policy methods, don't reuse `students.delete` for force-delete:

```
students.view
students.create
students.update
students.delete
students.restore
students.force-delete
```

```php
public function forceDelete(User $user, Student $student): bool
{
    return $user->can('students.force-delete');
}
```

Register all of these in `PermissionSeeder` (see `laravel-rbac-feature`). Typically only `super-admin`/`admin` get `*.force-delete`.

## Index / Listing Behavior

- Default index query excludes trashed records (Eloquent default behavior — no extra code needed).
- If the UI needs a "Trash" / "Sampah" view, add a dedicated filter/tab using `->onlyTrashed()`, not a separate duplicated page — reuse the same DataTable/page with a status filter (see `shadcn-datatable-server-side`).
- Never expose `withTrashed()` globally by default; it must be an explicit, permission-gated view.

## Do Not

- Do not hard-delete a business resource directly (`->forceDelete()`) from a normal "delete" action — that must be a separate, explicitly permissioned action.
- Do not forget `withTrashed()` on routes/bindings that need to operate on trashed records (restore, force-delete, trash listing).
- Do not apply soft deletes to models that are explicitly not supposed to have them (e.g. activity log entries, pivot/log-only tables).
