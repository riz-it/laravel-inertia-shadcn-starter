<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    /** Renders the starter Office dashboard. */
    public function index(): Response
    {
        return Inertia::render('office/dashboard');
    }
}
