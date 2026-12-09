<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class SaveExpenseRequest extends FormRequest
{
    /**
     * Validates a dated expense in whole rupiah.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'spent_on' => ['required', 'date_format:Y-m-d'],
            'description' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'integer', 'min:1', 'max:999999999999'],
        ];
    }

    /**
     * Returns only validated expense attributes.
     *
     * @return array{spent_on:string,description:string,amount:int}
     */
    public function details(): array
    {
        return [
            'spent_on' => (string) $this->string('spent_on'),
            'description' => (string) $this->string('description'),
            'amount' => $this->integer('amount'),
        ];
    }
}
