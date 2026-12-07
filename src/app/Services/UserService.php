<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class UserService
{
    /**
     * Returns a server-side paginated user list.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, User>
     */
    public function paginate(array $filters, int $perPage): LengthAwarePaginator
    {
        $search = $this->stringFilter($filters, 'search');
        $sort = $this->sort($filters);

        $query = User::query()
            ->with('roles:id,name')
            ->when($search !== null, function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhere('username', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%');
                });
            })
            ->when(($filters['status'] ?? null) === 'trashed', fn (Builder $query) => $query->onlyTrashed())
            ->when(($filters['status'] ?? null) === 'all', fn (Builder $query) => $query->withTrashed());

        if ($sort !== null) {
            $query->orderBy($sort, $this->direction($filters));
        } else {
            $query->latest();
        }

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Creates a user and synchronizes assigned roles atomically.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): User
    {
        return DB::transaction(function () use ($data): User {
            $user = User::query()->create($this->attributes($data, true));
            $user->syncRoles($this->roleIds($data));

            activity('users')->causedBy(auth()->user())->performedOn($user)
                ->withProperties(['roles' => $this->roleIds($data)])
                ->log('User created with roles');

            return $user->load('roles:id,name');
        });
    }

    /**
     * Updates a user and replaces its role assignments atomically.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(User $user, array $data): User
    {
        $actor = auth()->user();

        if ($actor?->is($user)) {
            if (! $this->isActive($data)) {
                throw ValidationException::withMessages(['is_active' => 'Anda tidak dapat menonaktifkan akun sendiri.']);
            }

            $currentRoleIds = $this->roleIds([
                'roles' => $user->roles()->pluck('roles.id')->all(),
            ]);
            $submittedRoleIds = $this->roleIds($data);
            sort($currentRoleIds);
            sort($submittedRoleIds);

            if ($currentRoleIds !== $submittedRoleIds) {
                throw ValidationException::withMessages(['roles' => 'Anda tidak dapat mengubah role akun sendiri.']);
            }
        }

        return DB::transaction(function () use ($user, $data): User {
            $user->update($this->attributes($data, false));
            $user->syncRoles($this->roleIds($data));

            activity('users')->causedBy(auth()->user())->performedOn($user)
                ->withProperties(['roles' => $this->roleIds($data)])
                ->log('User roles synchronized');

            return $user->refresh()->load('roles:id,name');
        });
    }

    /** Soft-deletes a managed user. */
    public function delete(User $user): void
    {
        $user->delete();
    }

    /** Restores a soft-deleted managed user. */
    public function restore(User $user): void
    {
        $user->restore();
    }

    /** Permanently deletes a soft-deleted managed user. */
    public function forceDelete(User $user): void
    {
        DB::transaction(function () use ($user): void {
            $user->syncRoles([]);
            $user->forceDelete();
        });
    }

    /**
     * Extracts persistence attributes while omitting a blank update password.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data, bool $creating): array
    {
        $attributes = [
            'name' => $data['name'],
            'username' => $data['username'],
            'email' => $data['email'],
            'is_active' => $this->isActive($data),
        ];

        if ($creating || (isset($data['password']) && is_string($data['password']) && $data['password'] !== '')) {
            $attributes['password'] = $data['password'];
        }

        return $attributes;
    }

    /**
     * Returns validated role identifiers.
     *
     * @param  array<string, mixed>  $data
     * @return list<int>
     */
    private function roleIds(array $data): array
    {
        $roles = $data['roles'] ?? [];
        if (! is_array($roles)) {
            return [];
        }

        $roleIds = [];
        foreach ($roles as $role) {
            if (is_int($role)) {
                $roleIds[] = $role;
            } elseif (is_string($role) && ctype_digit($role)) {
                $roleIds[] = (int) $role;
            }
        }

        return $roleIds;
    }

    /**
     * Normalizes Laravel boolean-compatible input into a strict boolean.
     *
     * @param  array<string, mixed>  $data
     */
    private function isActive(array $data): bool
    {
        return in_array($data['is_active'] ?? null, [true, 1, '1'], true);
    }

    /**
     * Safely reads a non-empty string filter.
     *
     * @param  array<string, mixed>  $filters
     */
    private function stringFilter(array $filters, string $key): ?string
    {
        $value = $filters[$key] ?? null;
        $value = is_string($value) ? trim($value) : '';

        return $value !== '' ? $value : null;
    }

    /**
     * Returns an allowed user sort column.
     *
     * @param  array<string, mixed>  $filters
     */
    private function sort(array $filters): ?string
    {
        $sort = $this->stringFilter($filters, 'sort');

        return in_array($sort, ['name', 'username', 'email', 'created_at'], true) ? $sort : null;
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
