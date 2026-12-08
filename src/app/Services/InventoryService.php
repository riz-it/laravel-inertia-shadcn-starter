<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\SaleLine;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class InventoryService
{
    /**
     * Applies a stock adjustment against the latest locked balance.
     *
     * @param  array{sku:string,name:string,size:string,color:string,price:int}  $details
     */
    public function save(?ProductVariant $variant, array $details, int $delta): void
    {
        DB::transaction(function () use ($variant, $details, $delta): void {
            $locked = $variant === null
                ? new ProductVariant
                : ProductVariant::query()->lockForUpdate()->findOrFail($variant->id);
            $stock = ($variant === null ? 0 : $locked->stock) + $delta;

            if ($stock < 0 || $stock > 1000000) {
                throw ValidationException::withMessages(['stock_delta' => 'Stok akhir harus antara 0 dan 1.000.000 pcs.']);
            }

            $locked->fill([...$details, 'stock' => $stock])->save();
        });
    }

    /** Archives a SKU while preserving its inventory and sales history. */
    public function archive(ProductVariant $variant): void
    {
        DB::transaction(function () use ($variant): void {
            ProductVariant::query()->lockForUpdate()->findOrFail($variant->id)->delete();
        });
    }

    /** Restores an archived SKU. */
    public function restore(ProductVariant $variant): void
    {
        DB::transaction(function () use ($variant): void {
            ProductVariant::onlyTrashed()->lockForUpdate()->findOrFail($variant->id)->restore();
        });
    }

    /** Permanently removes an archived SKU only if no sale references it. */
    public function purge(ProductVariant $variant): void
    {
        DB::transaction(function () use ($variant): void {
            $locked = ProductVariant::onlyTrashed()->lockForUpdate()->findOrFail($variant->id);

            if (SaleLine::query()->where('product_variant_id', $locked->id)->exists()) {
                throw ValidationException::withMessages(['variant' => 'SKU memiliki riwayat penjualan dan harus tetap diarsipkan.']);
            }

            activity('sales')->performedOn($locked)->withProperties(['sku' => $locked->sku])->log('SKU dihapus permanen');
            $locked->forceDelete();
        });
    }
}
