<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class CustomerLookupRequest extends FormRequest
{
    /**
     * Bounds the name or phone fragment used to search previous purchases.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return ['search' => ['required', 'string', 'min:2', 'max:120']];
    }
}
