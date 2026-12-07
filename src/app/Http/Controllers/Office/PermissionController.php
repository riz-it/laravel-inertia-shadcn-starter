<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Services\PermissionService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class PermissionController extends Controller
{
    /**
     * Creates the controller with permission query capabilities.
     */
    public function __construct(private readonly PermissionService $permissionService) {}

    /**
     * Renders a paginated and filtered permission index.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Permission::class);

        $perPage = max(1, min($request->integer('per_page', 25), 100));
        $filters = $this->filters($request, ['search', 'sort', 'direction', 'resource']);
        $filters['per_page'] = $perPage;
        $filters['page'] = max(1, $request->integer('page', 1));

        return Inertia::render('office/permissions/index', [
            'items' => $this->permissionService->paginate(
                $filters,
                $perPage,
            ),
            'resources' => $this->permissionService->resources(),
            'filters' => $filters,
        ]);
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
