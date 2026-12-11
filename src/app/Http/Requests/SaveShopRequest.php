<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class SaveShopRequest extends FormRequest
{
    /**
     * Validates the company profile and both receipt templates.
     *
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        $preview = $this->routeIs('office.shop-profile.preview');
        $channel = $preview ? $this->input('channel') : null;

        return [
            'name' => ['required', 'string', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:40'],
            'template' => $channel === 'whatsapp' ? ['exclude'] : ['required', 'string', 'max:5000'],
            'whatsapp_template' => match ($channel) {
                'print' => ['exclude'],
                'whatsapp' => ['required', 'string', 'max:5000'],
                default => ['sometimes', 'required', 'string', 'max:5000'],
            },
            'channel' => $preview ? ['sometimes', 'in:print,whatsapp'] : ['exclude'],
        ];
    }

    /** Returns the validated print template, when requested for preview. */
    public function printTemplate(): string
    {
        $value = $this->validated('template');

        return is_string($value) ? $value : '';
    }

    /** Returns the WhatsApp draft when supplied by a two-template client. */
    public function whatsappTemplate(): ?string
    {
        $value = $this->validated('whatsapp_template');

        return is_string($value) ? $value : null;
    }
}
