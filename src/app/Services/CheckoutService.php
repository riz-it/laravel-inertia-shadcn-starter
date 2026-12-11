<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\User;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CheckoutService
{
    /** Uses the same receipt renderer for all payment methods. */
    public function __construct(private readonly ReceiptService $receipts, private readonly CustomerService $customers) {}

    /**
     * Locks the cart, prices it with authoritative amounts, and records the sale once.
     *
     * @param  array<int, array{quantity:int,price:int}>  $cart
     */
    public function checkout(
        User $cashier,
        string $key,
        array $cart,
        string $method,
        int $tender,
        string $customer,
        string $phone,
    ): Sale {
        return DB::transaction(function () use ($cashier, $key, $cart, $method, $tender, $customer, $phone): Sale {
            // Serialize repeated submissions by the same cashier before taking variant locks.
            User::query()->lockForUpdate()->findOrFail($cashier->getKey());
            $existing = Sale::query()->where('cashier_id', $cashier->getKey())->where('checkout_key', $key)->first();

            if ($existing !== null) {
                return $existing;
            }

            $variants = ProductVariant::query()->whereKey(array_keys($cart))->orderBy('id')->lockForUpdate()->get();
            $total = 0;

            if ($variants->count() !== count($cart)) {
                throw ValidationException::withMessages(['items' => 'Ada barang yang sudah tidak aktif. Muat ulang katalog.']);
            }

            foreach ($variants as $variant) {
                $selection = $cart[$variant->id];

                if ($variant->stock < $selection['quantity']) {
                    throw ValidationException::withMessages(['items' => "Stok {$variant->sku} tinggal {$variant->stock} pcs."]);
                }

                if ($variant->price !== $selection['price']) {
                    throw ValidationException::withMessages(['items' => "Harga {$variant->sku} berubah. Hapus barang lalu tambahkan kembali dari katalog terbaru."]);
                }

                $total += $variant->price * $selection['quantity'];
            }

            if ($method === 'cash' && $tender < $total) {
                throw ValidationException::withMessages(['paid' => 'Uang tunai kurang dari total belanja.']);
            }

            $sale = Sale::query()->create([
                'cashier_id' => $cashier->getKey(),
                'checkout_key' => $key,
                'customer' => $customer === '' ? null : $customer,
                'phone' => $phone === '' ? null : $phone,
                'payment_method' => $method,
                'total' => $total,
                'paid' => $method === 'cash' ? $tender : $total,
                'receipt_html' => '',
                'receipt_text' => '',
            ]);

            foreach ($variants as $variant) {
                $quantity = $cart[$variant->id]['quantity'];
                $sale->lines()->create([
                    'product_variant_id' => $variant->id,
                    'sku' => $variant->sku,
                    'name' => $variant->name,
                    'size' => $variant->size,
                    'color' => $variant->color,
                    'price' => $variant->price,
                    'quantity' => $quantity,
                ]);
                $variant->update(['stock' => $variant->stock - $quantity]);
            }

            $sale->update($this->receipts->render($sale));
            $this->customers->remember($customer, $phone);

            return $sale;
        }, attempts: 3);
    }

    /** Marks the sale cancelled and returns its inventory exactly once. */
    public function void(Sale $sale): void
    {
        DB::transaction(function () use ($sale): void {
            $locked = Sale::query()->lockForUpdate()->findOrFail($sale->id);

            if ($locked->voided_at !== null) {
                return;
            }

            $lines = $locked->lines()->get()->keyBy('product_variant_id');
            $variants = ProductVariant::withTrashed()->whereKey($lines->keys()->all())->orderBy('id')->lockForUpdate()->get();

            foreach ($variants as $variant) {
                $line = $lines->get($variant->id);

                if ($line !== null) {
                    $variant->update(['stock' => $variant->stock + $line->quantity]);
                }
            }

            $locked->update(['voided_at' => Date::now()]);
            activity('sales')->performedOn($locked)->log('Penjualan dibatalkan dan stok dikembalikan');
        }, attempts: 3);
    }
}
