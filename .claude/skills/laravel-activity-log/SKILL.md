---
name: laravel-activity-log
description: Apply the project's activity logging conventions using spatie/laravel-activitylog. Use whenever a model or action needs to record who did what and when — creates, updates, deletes, restores, login/logout, role/permission changes, or any other auditable action.
---

# Activity Logging

This project logs user activity using `spatie/laravel-activitylog`. Do not build a custom audit-log table or introduce another logging package.

## Core Principle

Every model that represents a business resource (Role, Permission, Student, etc.) should log its own lifecycle events automatically. Non-model actions (login, logout, permission-denied attempts, bulk actions) are logged explicitly via `activity()`.

## Model-Level Logging (automatic)

Add the `LogsActivity` trait to any model that needs an audit trail:

```php
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

final class Role extends Model
{
    use LogsActivity, SoftDeletes;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('role')
            ->setDescriptionForEvent(fn (string $eventName) => "Role has been {$eventName}");
    }
}
```

Rules:
- `logOnly([...])` — list only the meaningful fillable fields, never log secrets (passwords, tokens, hashed values).
- `logOnlyDirty()` — only log fields that actually changed on update.
- `dontSubmitEmptyLogs()` — avoid noise from no-op saves.
- Always set `useLogName('<resource>')` so logs can be filtered per resource in the UI.

## Explicit / Custom Logging (non-model events)

Use `activity()` directly for events that aren't a simple model create/update/delete:

```php
activity('auth')
    ->causedBy($user)
    ->withProperties(['ip' => request()->ip()])
    ->log('User logged in');

activity('role')
    ->causedBy(auth()->user())
    ->performedOn($role)
    ->withProperties(['permissions' => $role->permissions->pluck('name')])
    ->log('Permissions synced for role');
```

Always set `causedBy()` explicitly in services/controllers when the action isn't tied directly to the currently authenticated user's own model save (e.g. bulk jobs, console commands, syncing permissions).

## Where to Put Explicit Log Calls

Put explicit `activity()->log(...)` calls inside the **Service** method that performs the operation — never inside the Controller, and never inside a React component. This keeps a single source of truth and keeps logging consistent regardless of entry point (web, API, artisan command).

```php
final class RoleService
{
    public function update(Role $role, array $data): Role
    {
        return DB::transaction(function () use ($role, $data) {
            $role->update(['name' => $data['name']]);
            $role->syncPermissions($data['permissions'] ?? []);

            activity('role')
                ->causedBy(auth()->user())
                ->performedOn($role)
                ->withProperties(['permissions' => $data['permissions'] ?? []])
                ->log('Role permissions updated');

            return $role->refresh();
        });
    }
}
```

## Viewing Activity Logs (feature scope)

If the project needs a "Log Aktivitas" page:

```
app/Http/Controllers/ActivityLogController.php
resources/js/Pages/ActivityLogs/Index.tsx
```

- List activities newest-first, filterable by `log_name`, `causer`, `subject_type`, and date range.
- Use the project's server-side DataTable convention (`shadcn-datatable-server-side`) for this list — activity logs can grow large, never load all of them client-side.
- Required permission: `activity-logs.view`. Register it in `PermissionSeeder` like any other resource (see `laravel-rbac-feature`).
- This page is read-only. Never allow editing or deleting activity log entries through the UI (deleting logs defeats the purpose of an audit trail). If retention/pruning is needed, use a scheduled artisan command, not a UI delete button.

## Soft Deletes Interaction

When a model uses both `SoftDeletes` and `LogsActivity`, `deleted` and `restored` events are both meaningful — make sure `getActivitylogOptions()` doesn't suppress them, and use `setDescriptionForEvent` so log entries read naturally ("Role has been deleted" vs "Role has been restored"). See `laravel-soft-deletes`.

## Do Not

- Do not log sensitive fields (passwords, tokens, raw hashed secrets).
- Do not put `activity()->log()` calls inside Controllers or React components.
- Do not allow activity log rows to be edited or deleted via the app UI.
- Do not build a second, custom-rolled audit table alongside `spatie/laravel-activitylog`.
