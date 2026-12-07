<?php

namespace App\Http\Controllers\Office\Settings;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

final class AppearanceController extends Controller
{
    /**
     * Renders the Office appearance settings page.
     */
    public function edit(): Response
    {
        return Inertia::render('office/settings/appearance');
    }
}
