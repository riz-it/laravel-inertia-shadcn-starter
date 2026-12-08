<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $product_variant_id
 * @property string $sku
 * @property string $name
 * @property string $size
 * @property string $color
 * @property int $price
 * @property int $quantity
 */
#[Fillable(['product_variant_id', 'sku', 'name', 'size', 'color', 'price', 'quantity'])]
final class SaleLine extends Model
{
    public $timestamps = false;

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['product_variant_id' => 'integer', 'price' => 'integer', 'quantity' => 'integer'];
    }
}
