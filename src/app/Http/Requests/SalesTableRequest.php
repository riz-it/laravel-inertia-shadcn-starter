<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class SalesTableRequest extends FormRequest
{
    /**
     * Restricts table filters to known values and bounded sizes.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:150'],
            'sort' => ['nullable', 'string', 'max:30'],
            'direction' => ['nullable', 'in:asc,desc'],
            'page' => ['nullable', 'integer', 'min:1', 'max:1000000'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'archived' => ['nullable', 'in:yes,no'],
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', ...($this->filled('from') ? ['after_or_equal:from'] : [])],
            'method' => ['nullable', 'in:cash,qris,transfer,card'],
        ];
    }

    /** @return array{search:string,sort:string,direction:'asc'|'desc',page:int,per_page:int,archived:string,from:string,to:string,method:string} */
    public function filters(): array
    {
        return [
            'search' => (string) $this->string('search'),
            'sort' => (string) $this->string('sort'),
            'direction' => $this->string('direction')->exactly('asc') ? 'asc' : 'desc',
            'page' => $this->integer('page', 1),
            'per_page' => $this->integer('per_page', 15),
            'archived' => (string) $this->string('archived'),
            'from' => (string) $this->string('from'),
            'to' => (string) $this->string('to'),
            'method' => (string) $this->string('method'),
        ];
    }
}
