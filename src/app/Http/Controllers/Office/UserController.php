<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\Role;
use App\Models\User;
use App\Services\UserService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class UserController extends Controller
{
    /** Creates the controller with user-management operations. */
    public function __construct(private readonly UserService $userService) {}

    /** Renders the paginated user-management index. */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', User::class);

        $perPage = max(1, min($request->integer('per_page', 15), 100));
        $filters = $this->filters($request, ['search', 'sort', 'direction', 'status']);
        $filters['per_page'] = $perPage;
        $filters['page'] = max(1, $request->integer('page', 1));

        return Inertia::render('office/users/index', [
            'users' => $this->userService->paginate($filters, $perPage),
            'filters' => $filters,
        ]);
    }

    /** Renders the create-user form with assignable roles. */
    public function create(): Response
    {
        $this->authorize('create', User::class);

        return Inertia::render('office/users/create', ['roles' => $this->roles()]);
    }

    /** Creates a database-backed user from validated input. */
    public function store(StoreUserRequest $request): RedirectResponse
    {
        $this->authorize('create', User::class);
        $this->userService->create($request->validated());

        return to_route('office.users.index');
    }

    /** Renders the edit-user form with existing role assignments. */
    public function edit(User $user): Response
    {
        $this->authorize('update', $user);

        return Inertia::render('office/users/edit', [
            'managedUser' => $user->load('roles:id,name'),
            'roles' => $this->roles(),
        ]);
    }

    /** Updates a database-backed user from validated input. */
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);
        $this->userService->update($user, $request->validated());

        return to_route('office.users.index');
    }

    /** Soft-deletes a user other than the current actor. */
    public function destroy(User $user): RedirectResponse
    {
        $this->authorize('delete', $user);
        $this->userService->delete($user);

        return to_route('office.users.index');
    }

    /** Restores a soft-deleted user. */
    public function restore(User $user): RedirectResponse
    {
        $this->authorize('restore', $user);
        $this->userService->restore($user);

        return to_route('office.users.index');
    }

    /** Permanently deletes a soft-deleted user. */
    public function forceDelete(User $user): RedirectResponse
    {
        $this->authorize('forceDelete', $user);
        $this->userService->forceDelete($user);

        return to_route('office.users.index');
    }

    /** @return Collection<int, Role> */
    private function roles(): Collection
    {
        return Role::query()->orderBy('name')->get(['id', 'name']);
    }

    /**
     * Extracts non-empty filters supported by the user index.
     *
     * @param  list<string>  $keys
     * @return array<string, mixed>
     */
    private function filters(Request $request, array $keys): array
    {
        $filters = [];

        foreach ($request->only($keys) as $key => $value) {
            if (is_string($key) && $value !== null && $value !== '') {
                $filters[$key] = $value;
            }
        }

        return $filters;
    }
}
