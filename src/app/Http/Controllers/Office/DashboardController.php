<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Services\SalesCatalogService;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    /** Renders Office with POS metrics according to the viewer’s permissions. */
    public function index(SalesCatalogService $catalog): Response
    {
        return Inertia::render('office/dashboard', [
            'today' => Gate::allows('sales-reports.view') ? $catalog->today() : null,
            'stock' => Gate::allows('inventory.view') ? $catalog->stockSummary() : null,
        ]);
    }
}
