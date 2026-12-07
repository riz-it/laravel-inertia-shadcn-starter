<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRoleRequest;
use App\Http\Requests\UpdateRoleRequest;
use App\Models\Permission;
use App\Models\Role;
use App\Services\RoleService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class RoleController extends Controller
{
    /**
     * Creates the controller with role management capabilities.
     */
    public function __construct(private readonly RoleService $roleService) {}

    /**
     * Renders a paginated and filtered role index.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Role::class);

        $perPage = max(1, min($request->integer('per_page', 15), 100));
        $filters = $this->filters($request, ['search', 'sort', 'direction', 'status']);
        $filters['per_page'] = $perPage;
        $filters['page'] = max(1, $request->integer('page', 1));

        return Inertia::render('office/roles/index', [
            'roles' => $this->roleService->paginate(
                $filters,
                $perPage,
            ),
            'filters' => $filters,
        ]);
    }

    /**
     * Renders the role creation form with assignable permissions.
     */
    public function create(): Response
    {
        $this->authorize('create', Role::class);

        return Inertia::render('office/roles/create', [
            'allPermissions' => $this->allPermissions(),
        ]);
    }

    /**
     * Creates a role from validated input.
     */
    public function store(StoreRoleRequest $request): RedirectResponse
    {
        $this->authorize('create', Role::class);

        $this->roleService->create($request->validated());

        return to_route('office.roles.index');
    }

    /**
     * Renders the role edit form with its assigned permissions.
     */
    public function edit(Role $role): Response
    {
        $this->authorize('update', $role);

        return Inertia::render('office/roles/edit', [
            'role' => $role->load('permissions:id,name'),
            'allPermissions' => $this->allPermissions(),
        ]);
    }

    /**
     * Updates the role from validated input.
     */
    public function update(UpdateRoleRequest $request, Role $role): RedirectResponse
    {
        $this->authorize('update', $role);

        $this->roleService->update($role, $request->validated());

        return to_route('office.roles.index');
    }

    /**
     * Deletes an unassigned role after its policy authorizes the action.
     */
    public function destroy(Role $role): RedirectResponse
    {
        // 422: still-assigned role is a business conflict; 403: authorization lives in the policy.
        if ($role->users()->exists()) {
            abort(422, 'Cannot delete a role that is still assigned to users.');
        }

        $this->authorize('delete', $role);

        $this->roleService->delete($role);

        return to_route('office.roles.index');
    }

    /**
     * Restores a soft-deleted role.
     */
    public function restore(Role $role): RedirectResponse
    {
        $this->authorize('restore', $role);

        $this->roleService->restore($role);

        return to_route('office.roles.index');
    }

    /**
     * Permanently deletes a soft-deleted role.
     */
    public function forceDelete(Role $role): RedirectResponse
    {
        $this->authorize('forceDelete', $role);

        $this->roleService->forceDelete($role);

        return to_route('office.roles.index');
    }

    /**
     * Returns all permissions available for role assignment in name order.
     *
     * @return Collection<int, Permission>
     */
    private function allPermissions(): Collection
    {
        return Permission::query()->orderBy('name')->get(['id', 'name']);
    }

    /**
     * Extracts non-empty filter values allowed by the endpoint.
     *
     * @param  array<int, string>  $keys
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
