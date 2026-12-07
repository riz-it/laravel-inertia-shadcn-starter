<?php

namespace App\Services;

use App\Models\Permission;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

final class PermissionService
{
    /**
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Permission>
     */
    public function paginate(array $filters, int $perPage = 25): LengthAwarePaginator
    {
        $search = $this->stringFilter($filters, 'search');
        $resource = $this->stringFilter($filters, 'resource');
        $sort = $this->sort($filters);

        $query = Permission::query()
            ->with('roles:id,name')
            ->when($search !== null, function (Builder $q) use ($search): void {
                $q->where('name', 'like', '%'.$search.'%');
            })
            ->when($resource !== null, function (Builder $q) use ($resource): void {
                $q->where('name', 'like', $resource.'.%');
            });

        if ($sort !== null) {
            $query->orderBy($sort, $this->direction($filters));
        } else {
            $query->orderBy('name');
        }

        return $query
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Distinct resource prefixes, e.g. ["activity-logs", "permissions", "roles", "settings"].
     *
     * @return array<int, string>
     */
    public function resources(): array
    {
        return Permission::all()
            ->map(fn (Permission $p) => str($p->name)->before('.'))
            ->unique()
            ->sort()
            ->values()
            ->all();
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
     * Returns an allowed permission sort field.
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
