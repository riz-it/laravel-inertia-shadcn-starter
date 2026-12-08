<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\SalesTableRequest;
use App\Http\Requests\SaveVariantRequest;
use App\Models\ProductVariant;
use App\Services\InventoryService;
use App\Services\SalesCatalogService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class InventoryController extends Controller
{
    /** Wires catalog reads and stock mutations. */
    public function __construct(private readonly SalesCatalogService $read, private readonly InventoryService $inventory) {}

    /** Displays the active or archived SKU catalog. */
    public function index(SalesTableRequest $request): Response
    {
        $filters = $request->filters();

        return Inertia::render('office/inventory/index', ['variants' => $this->read->variants($filters), 'filters' => $filters]);
    }

    /** Adds a new SKU and its initial stock. */
    public function store(SaveVariantRequest $request): RedirectResponse
    {
        $this->inventory->save(null, $request->details(), $request->integer('stock_delta'));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'SKU ditambahkan.']);

        return back();
    }

    /** Updates SKU details and optionally adjusts its stock. */
    public function update(SaveVariantRequest $request, ProductVariant $variant): RedirectResponse
    {
        $this->inventory->save($variant, $request->details(), $request->integer('stock_delta'));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'SKU diperbarui.']);

        return back();
    }

    /** Removes a SKU from the sellable catalog. */
    public function destroy(ProductVariant $variant): RedirectResponse
    {
        $this->inventory->archive($variant);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'SKU diarsipkan.']);

        return back();
    }

    /** Returns an archived SKU to the catalog. */
    public function restore(ProductVariant $variant): RedirectResponse
    {
        $this->inventory->restore($variant);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'SKU dipulihkan.']);

        return back();
    }

    /** Permanently removes an eligible archived SKU. */
    public function forceDelete(ProductVariant $variant): RedirectResponse
    {
        $this->inventory->purge($variant);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'SKU dihapus permanen.']);

        return back();
    }
}
