<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Spatie\Activitylog\Models\Activity;

final class ActivityLogService
{
    /**
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Activity>
     */
    public function paginate(array $filters, int $perPage = 25): LengthAwarePaginator
    {
        $perPage = max(1, min($perPage, 100));
        $logName = $this->stringFilter($filters, 'log_name');
        $search = $this->stringFilter($filters, 'search');

        return Activity::query()
            ->with('causer:id,name,email,username')
            ->when($logName !== null, function (Builder $query) use ($logName): void {
                $query->where('log_name', $logName);
            })
            ->when($search !== null, function (Builder $query) use ($search): void {
                $query->where('description', 'like', '%'.$search.'%');
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Returns a non-empty string filter after safely narrowing untrusted query input.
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
}
