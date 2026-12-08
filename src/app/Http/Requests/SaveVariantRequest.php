<?php

namespace App\Http\Requests;

use App\Models\ProductVariant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

final class SaveVariantRequest extends FormRequest
{
    /**
     * Validates SKU metadata and a signed stock movement in pieces.
     *
     * @return array<string, list<string|Unique>>
     */
    public function rules(): array
    {
        $variant = $this->route('variant');
        $sku = Rule::unique('product_variants', 'sku');

        if ($variant instanceof ProductVariant) {
            $sku->ignore($variant);
        }

        return [
            'sku' => ['required', 'string', 'max:60', $sku],
            'name' => ['required', 'string', 'max:150'],
            'size' => ['required', 'string', 'max:40'],
            'color' => ['nullable', 'string', 'max:60'],
            'price' => ['required', 'integer', 'min:1', 'max:1000000000'],
            'stock_delta' => ['required', 'integer', $variant instanceof ProductVariant ? 'min:-1000000' : 'min:0', 'max:1000000'],
        ];
    }

    /** @return array{sku:string,name:string,size:string,color:string,price:int} */
    public function details(): array
    {
        return [
            'sku' => (string) $this->string('sku'),
            'name' => (string) $this->string('name'),
            'size' => (string) $this->string('size'),
            'color' => (string) $this->string('color'),
            'price' => $this->integer('price'),
        ];
    }
}
