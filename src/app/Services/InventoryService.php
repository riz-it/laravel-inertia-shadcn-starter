<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\SaleLine;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

final class InventoryService
{
    private const PHOTO_DIRECTORY = 'inventory/photos';

    /** Wires storage for the SKU photo lifecycle. */
    public function __construct(private readonly StorageService $storage) {}

    /**
     * Applies stock and photo changes against the latest locked SKU.
     *
     * @param  array{sku:string,name:string,size:string,color:string,price:int,description?:string|null,cost_price?:int|null}  $details
     * @param  list<UploadedFile>  $photos
     * @param  list<string>  $removedPhotos
     */
    public function save(?ProductVariant $variant, array $details, int $delta, array $photos, array $removedPhotos): void
    {
        $uploaded = [];

        try {
            DB::transaction(function () use ($variant, $details, $delta, $photos, $removedPhotos, &$uploaded): void {
                $locked = $variant === null
                    ? new ProductVariant
                    : ProductVariant::query()->lockForUpdate()->findOrFail($variant->id);
                $stock = ($variant === null ? 0 : $locked->stock) + $delta;

                if ($stock < 0 || $stock > 1000000) {
                    throw ValidationException::withMessages(['stock_delta' => 'Stok akhir harus antara 0 dan 1.000.000 pcs.']);
                }

                $existing = $locked->photo_paths ?? [];
                $remove = array_values(array_filter($existing, static fn (string $path): bool => in_array(basename($path), $removedPhotos, true)));
                $kept = array_values(array_diff($existing, $remove));

                if (count($kept) + count($photos) > 5) {
                    throw ValidationException::withMessages(['photos' => 'Setiap barang dapat memiliki maksimal 5 foto.']);
                }

                foreach ($photos as $photo) {
                    $uploaded[] = $this->storage->store($photo, self::PHOTO_DIRECTORY);
                }

                $locked->fill([...$details, 'stock' => $stock]);

                if ($uploaded !== [] || $remove !== []) {
                    $locked->photo_paths = [...$kept, ...$uploaded];
                }

                $locked->save();

                if ($remove !== []) {
                    DB::afterCommit(fn () => $this->storage->delete($remove));
                }
            });
        } catch (Throwable $exception) {
            $this->storage->delete($uploaded);

            throw $exception;
        }
    }

    /** Serves a photo only when its path belongs to the SKU. */
    public function photo(ProductVariant $variant, string $photo): StreamedResponse
    {
        $path = self::PHOTO_DIRECTORY.'/'.$photo;
        abort_unless(in_array($path, $variant->photo_paths ?? [], true), 404);

        return $this->storage->response($path);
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
                throw ValidationException::withMessages(['variant' => 'Barang memiliki riwayat penjualan dan harus tetap diarsipkan.']);
            }

            activity('sales')->performedOn($locked)->withProperties(['sku' => $locked->sku])->log('SKU dihapus permanen');
            $paths = $locked->photo_paths ?? [];
            $locked->forceDelete();

            if ($paths !== []) {
                DB::afterCommit(fn () => $this->storage->delete($paths));
            }
        });
    }
}
