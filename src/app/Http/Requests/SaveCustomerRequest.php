<?php

namespace App\Http\Requests;

use App\Support\WhatsappNumber;
use Illuminate\Foundation\Http\FormRequest;

final class SaveCustomerRequest extends FormRequest
{
    /**
     * Validates customer biodata and permits a phone-only contact.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['nullable', 'required_without:phone', 'string', 'max:120'],
            'phone' => ['nullable', 'required_without:name', 'string', 'regex:/^[1-9][0-9]{7,14}$/D'],
            'address' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /** Normalizes mobile numbers consistently with checkout. */
    protected function prepareForValidation(): void
    {
        $phone = $this->input('phone');

        if (is_string($phone) && $phone !== '') {
            $this->merge(['phone' => WhatsappNumber::normalize($phone)]);
        }
    }

    /**
     * Returns validated biodata with blank optional fields represented as null.
     *
     * @return array{name:string|null,phone:string|null,address:string|null}
     */
    public function details(): array
    {
        return [
            'name' => $this->filled('name') ? (string) $this->string('name') : null,
            'phone' => $this->filled('phone') ? (string) $this->string('phone') : null,
            'address' => $this->filled('address') ? (string) $this->string('address') : null,
        ];
    }
}
