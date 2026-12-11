<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property int $id
 * @property string $sku
 * @property string $name
 * @property string $size
 * @property string $color
 * @property int $price
 * @property int $stock
 * @property list<string>|null $photo_paths
 */
#[Fillable(['sku', 'name', 'size', 'color', 'price', 'stock', 'photo_paths'])]
final class ProductVariant extends Model
{
    use LogsActivity, SoftDeletes;

    protected $hidden = ['photo_paths'];

    /** Records catalog and stock changes with the acting user. */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->useLogName('sales')->logFillable()->logOnlyDirty()->dontLogEmptyChanges();
    }

    /**
     * Casts SKU values and the ordered list of stored photo paths.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['price' => 'integer', 'stock' => 'integer', 'photo_paths' => 'array'];
    }
}
