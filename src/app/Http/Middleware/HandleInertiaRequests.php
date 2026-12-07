<?php

namespace App\Http\Middleware;

use App\Models\AppSetting;
use App\Services\AppSettingService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     */
    protected $rootView = 'app';

    /**
     * Returns the current Inertia asset version for cache invalidation.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Builds the Inertia props shared by every response.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            // getAllPermissions() includes permissions inherited via roles; getPermissionNames()
            // returns only direct user permissions, which is empty for role-based access (RBAC).
            'permissions' => $request->user() ? $request->user()->getAllPermissions()->pluck('name')->all() : [],
            'flash' => [
                'paymentHubApiKey' => $request->session()->get('paymentHubApiKey'),
                'manualCallbackResult' => $request->session()->get('manualCallbackResult'),
                'providerTestResult' => $request->session()->get('providerTestResult'),
            ],
            'theme' => [
                'primaryColor' => AppSetting::get('primary_color'),
                'palette' => app(AppSettingService::class)->themePalette(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
