<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $cashier_id
 * @property int $id
 * @property string|null $customer
 * @property string|null $phone
 * @property string $payment_method
 * @property int $total
 * @property int $paid
 * @property string $receipt_html
 * @property string $receipt_text
 * @property Carbon $created_at
 * @property Carbon|null $voided_at
 */
#[Fillable(['cashier_id', 'checkout_key', 'customer', 'phone', 'payment_method', 'total', 'paid', 'receipt_html', 'receipt_text', 'voided_at'])]
final class Sale extends Model
{
    use LogsActivity;

    public const PAYMENT_METHODS = ['cash' => 'Tunai', 'qris' => 'QRIS', 'transfer' => 'Transfer', 'card' => 'Kartu'];

    /** Excludes customer contact details and receipt content from the audit properties. */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->useLogName('sales')->logOnly(['cashier_id', 'total', 'payment_method', 'voided_at'])
            ->logOnlyDirty()->dontLogEmptyChanges();
    }

    /**
     * Returns immutable line snapshots for a sale.
     *
     * @return HasMany<SaleLine, $this>
     */
    public function lines(): HasMany
    {
        return $this->hasMany(SaleLine::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['cashier_id' => 'integer', 'total' => 'integer', 'paid' => 'integer', 'voided_at' => 'immutable_datetime'];
    }
}
