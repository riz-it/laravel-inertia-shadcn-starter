<?php

namespace App\Services;

use App\Models\Role;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

final class RoleService
{
    /**
     * Creates a role and synchronizes the submitted permission identifiers.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Role
    {
        return DB::transaction(function () use ($data) {
            $role = Role::query()->create(['name' => $data['name']]);
            $role->syncPermissions($this->permissionIds($data));

            activity('role')
                ->causedBy(auth()->user())
                ->performedOn($role)
                ->withProperties(['permissions' => $data['permissions'] ?? []])
                ->log('Role created with permissions');

            return $role;
        });
    }

    /**
     * Updates a role and replaces its assigned permissions.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Role $role, array $data): Role
    {
        return DB::transaction(function () use ($role, $data) {
            $role->update(['name' => $data['name']]);
            $role->syncPermissions($this->permissionIds($data));

            activity('role')
                ->causedBy(auth()->user())
                ->performedOn($role)
                ->withProperties(['permissions' => $data['permissions'] ?? []])
                ->log('Role permissions updated');

            return $role->refresh();
        });
    }

    /**
     * Normalize submitted permission ids (form data may arrive as strings).
     *
     * @param  array<string, mixed>  $data
     * @return array<int, int>
     */
    private function permissionIds(array $data): array
    {
        $permissions = $data['permissions'] ?? [];

        if (! is_array($permissions)) {
            return [];
        }

        $ids = [];
        foreach ($permissions as $permission) {
            if (is_int($permission)) {
                $ids[] = $permission;
            } elseif (is_string($permission) && ctype_digit($permission)) {
                $ids[] = (int) $permission;
            }
        }

        return $ids;
    }

    /**
     * Soft-delete. Authorization guards live in RolePolicy::delete.
     */
    public function delete(Role $role): void
    {
        $role->delete();
    }

    /** Restores a soft-deleted role and records the audit event. */
    public function restore(Role $role): void
    {
        $role->restore();

        activity('role')
            ->causedBy(auth()->user())
            ->performedOn($role)
            ->log('Role restored');
    }

    /** Permanently deletes a role and records the audit event. */
    public function forceDelete(Role $role): void
    {
        $role->forceDelete();

        activity('role')
            ->causedBy(auth()->user())
            ->performedOn($role)
            ->log('Role force deleted');
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Role>
     */
    public function paginate(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $search = $this->stringFilter($filters, 'search');
        $sort = $this->sort($filters);

        $query = Role::query()
            ->with('permissions:id,name')
            ->withCount('permissions')
            ->when($search !== null, function (Builder $q) use ($search): void {
                $q->where('name', 'like', '%'.$search.'%');
            })
            ->when(($filters['status'] ?? null) === 'trashed', fn (Builder $q) => $q->onlyTrashed())
            ->when(($filters['status'] ?? null) === 'all', fn (Builder $q) => $q->withTrashed());

        if ($sort !== null) {
            $query->orderBy($sort, $this->direction($filters));
        } else {
            $query->latest();
        }

        return $query
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Safely narrows non-empty string filters.
     *
     * @param  array<string, mixed>  $filters
     */
    private function stringFilter(array $filters, string $key): ?string
    {
        $value = $filters[$key] ?? null;
        if (! is_string($value)) {
            return null;
        }
        $value = trim($value);

        return $value === '' ? null : $value;
    }

    /**
     * Returns an allowed role sort field.
     *
     * @param  array<string, mixed>  $filters
     */
    private function sort(array $filters): ?string
    {
        $sort = $this->stringFilter($filters, 'sort');

        return in_array($sort, ['name', 'created_at'], true) ? $sort : null;
    }

    /**
     * Returns an Eloquent-supported sort direction.
     *
     * @param  array<string, mixed>  $filters
     * @return 'asc'|'desc'
     */
    private function direction(array $filters): string
    {
        return $this->stringFilter($filters, 'direction') === 'desc' ? 'desc' : 'asc';
    }
}
