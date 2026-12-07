<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ActivityLogController extends Controller
{
    /**
     * Creates the controller with activity-log query capabilities.
     */
    public function __construct(private readonly ActivityLogService $activityLogService) {}

    /**
     * Renders a paginated and filtered activity-log index.
     */
    public function index(Request $request): Response
    {
        $perPage = max(1, min($request->integer('per_page', 25), 100));
        $filters = $this->filters($request, ['search', 'log_name']);
        $filters['per_page'] = $perPage;
        $filters['page'] = max(1, $request->integer('page', 1));

        return Inertia::render('office/activity-logs/index', [
            'activities' => $this->activityLogService->paginate($filters, $perPage),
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
