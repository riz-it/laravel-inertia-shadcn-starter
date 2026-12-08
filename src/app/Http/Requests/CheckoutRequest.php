<?php

namespace App\Http\Requests;

use App\Models\Sale;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\In;

final class CheckoutRequest extends FormRequest
{
    /**
     * Validates payment, WhatsApp number format and cart quantities.
     *
     * @return array<string, list<string|In>>
     */
    public function rules(): array
    {
        return [
            'checkout_key' => ['required', 'uuid'],
            'customer' => ['nullable', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'regex:/^[1-9][0-9]{7,14}$/D'],
            'payment_method' => ['required', Rule::in(array_keys(Sale::PAYMENT_METHODS))],
            'paid' => ['required_if:payment_method,cash', 'nullable', 'integer', 'min:0', 'max:100000000000000'],
            'items' => ['required', 'array', 'list', 'min:1', 'max:50'],
            'items.*' => ['required', 'array:id,quantity,price'],
            'items.*.id' => ['required', 'integer', 'min:1', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000'],
            'items.*.price' => ['required', 'integer', 'min:1', 'max:1000000000'],
        ];
    }

    /** Normalizes Indonesian local numbers and formatted international numbers. */
    protected function prepareForValidation(): void
    {
        $phone = $this->input('phone');

        if (! is_string($phone) || $phone === '') {
            return;
        }

        $phone = preg_replace('/[\s().-]/u', '', $phone) ?? $phone;
        $phone = str_starts_with($phone, '+') ? substr($phone, 1) : $phone;
        $this->merge(['phone' => str_starts_with($phone, '0') ? '62'.substr($phone, 1) : $phone]);
    }

    /**
     * Returns a typed cart keyed by variant ID.
     *
     * @return array<int, array{quantity:int,price:int}>
     */
    public function cart(): array
    {
        $cart = [];

        foreach (array_keys($this->array('items')) as $index) {
            $cart[$this->integer("items.$index.id")] = [
                'quantity' => $this->integer("items.$index.quantity"),
                'price' => $this->integer("items.$index.price"),
            ];
        }

        return $cart;
    }
}
