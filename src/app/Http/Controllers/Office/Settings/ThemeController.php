<?php

namespace App\Http\Controllers\Office\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateThemeRequest;
use App\Models\AppSetting;
use App\Services\AppSettingService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class ThemeController extends Controller
{
    /**
     * Creates the controller with theme-setting update capabilities.
     */
    public function __construct(private readonly AppSettingService $appSettingService) {}

    /**
     * Renders the Office theme settings page.
     */
    public function edit(): Response
    {
        return Inertia::render('office/settings/theme', [
            'primaryColor' => AppSetting::get('primary_color'),
            'themePalette' => $this->appSettingService->themePalette(),
        ]);
    }

    /**
     * Persists the validated theme configuration and flashes confirmation.
     */
    public function update(UpdateThemeRequest $request): RedirectResponse
    {
        $themeData = $request->themeData();

        $this->appSettingService->updateTheme(
            $themeData['primary_color'],
            $themeData['theme_palette'],
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Theme updated.')]);

        return back();
    }
}
