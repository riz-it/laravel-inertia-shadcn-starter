<?php

namespace App\Http\Requests;

use App\Models\ProductVariant;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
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
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'cost_price' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:1000000000'],
            'photos' => ['sometimes', 'array', 'list', 'max:5'],
            'photos.*' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'image', 'max:1024'],
            'remove_photos' => ['sometimes', 'array', 'list', 'max:5'],
            'remove_photos.*' => ['required', 'string', 'max:80'],
            'stock_delta' => ['required', 'integer', $variant instanceof ProductVariant ? 'min:-1000000' : 'min:0', 'max:1000000'],
        ];
    }

    /**
     * Names inventory fields as they appear in the form.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['sku' => 'kode barang', 'description' => 'deskripsi', 'cost_price' => 'harga modal'];
    }

    /**
     * Returns new uploads that passed validation.
     *
     * @return list<UploadedFile>
     */
    public function photos(): array
    {
        $photos = $this->validated('photos');

        return is_array($photos) ? array_values(array_filter($photos, static fn (mixed $photo): bool => $photo instanceof UploadedFile)) : [];
    }

    /**
     * Returns photo filenames requested for removal.
     *
     * @return list<string>
     */
    public function removedPhotos(): array
    {
        $photos = $this->validated('remove_photos');

        return is_array($photos) ? array_values(array_filter($photos, is_string(...))) : [];
    }

    /**
     * Returns validated catalog fields with their storage types.
     *
     * @return array{sku:string,name:string,size:string,color:string,price:int,description?:string|null,cost_price?:int|null}
     */
    public function details(): array
    {
        return [
            'sku' => (string) $this->string('sku'),
            'name' => (string) $this->string('name'),
            'size' => (string) $this->string('size'),
            'color' => (string) $this->string('color'),
            'price' => $this->integer('price'),
            ...($this->has('description') ? ['description' => $this->filled('description') ? (string) $this->string('description') : null] : []),
            ...($this->has('cost_price') ? ['cost_price' => $this->filled('cost_price') ? $this->integer('cost_price') : null] : []),
        ];
    }
}
