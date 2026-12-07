<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class UpdateThemeRequest extends FormRequest
{
    /**
     * Defers theme update authorization to the settings route middleware.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Validates HSL triplets in shadcn format or OKLCH CSS color functions.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        $cssColorPattern = '(?:\d{1,3}(\.\d+)?\s+\d{1,3}(\.\d+)?%\s+\d{1,3}(\.\d+)?%|oklch\((?:\d{1,3}(\.\d+)?%|\d+(\.\d+)?|\.\d+)\s+(?:\.\d+|\d+(?:\.\d+)?)\s+\d{1,3}(\.\d+)?\))';

        return [
            'primary_color' => [
                'required',
                'string',
                "regex:/^{$cssColorPattern}$/",
            ],
            'theme_palette' => [
                'nullable',
                'array:secondary,accent,primaryForeground',
            ],
            'theme_palette.secondary' => [
                'required_with:theme_palette',
                'string',
                "regex:/^{$cssColorPattern}$/",
            ],
            'theme_palette.accent' => [
                'required_with:theme_palette',
                'string',
                "regex:/^{$cssColorPattern}$/",
            ],
            'theme_palette.primaryForeground' => [
                'sometimes',
                'string',
                "regex:/^{$cssColorPattern}$/",
            ],
        ];
    }

    /**
     * Returns validated colors in the shape expected by the theme settings service.
     *
     * @return array{primary_color: string, theme_palette: array<string, string>|null}
     */
    public function themeData(): array
    {
        $validated = $this->validated();
        $primaryColor = $validated['primary_color'] ?? null;
        $themePalette = $validated['theme_palette'] ?? null;

        return [
            'primary_color' => is_string($primaryColor) ? $primaryColor : '',
            'theme_palette' => $this->stringMap($themePalette),
        ];
    }

    /**
     * Narrows an untrusted palette value to a map of CSS color strings.
     *
     * @return array<string, string>|null
     */
    private function stringMap(mixed $value): ?array
    {
        if ($value === null) {
            return null;
        }

        if (! is_array($value)) {
            return null;
        }

        $palette = [];

        foreach ($value as $key => $color) {
            if (! is_string($key) || ! is_string($color)) {
                return null;
            }

            $palette[$key] = $color;
        }

        return $palette;
    }
}
