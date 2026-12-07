<?php

namespace App\Services;

use App\Models\AppSetting;
use Illuminate\Support\Facades\DB;
use JsonException;

final class AppSettingService
{
    /**
     * @return array<string, string>|null
     */
    public function themePalette(): ?array
    {
        $value = AppSetting::get('theme_palette');

        if ($value === null) {
            return null;
        }

        try {
            $palette = json_decode($value, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            return null;
        }

        if (! is_array($palette)) {
            return null;
        }

        return $this->stringPalette($palette);
    }

    /**
     * @param  array<string, string>|null  $themePalette
     */
    public function updateTheme(string $primaryColor, ?array $themePalette = null): void
    {
        DB::transaction(function () use ($primaryColor, $themePalette): void {
            AppSetting::updateOrCreate(
                ['key' => 'primary_color'],
                ['value' => $primaryColor],
            );

            if ($themePalette === null) {
                AppSetting::query()->where('key', 'theme_palette')->delete();
            } else {
                AppSetting::updateOrCreate(
                    ['key' => 'theme_palette'],
                    ['value' => json_encode($themePalette, JSON_THROW_ON_ERROR)],
                );
            }

            activity('settings')
                ->causedBy(auth()->user())
                ->withProperties([
                    'primary_color' => $primaryColor,
                    'theme_palette' => $themePalette,
                ])
                ->log('Theme palette updated');
        });
    }

    /**
     * Retains only JSON palettes whose keys and colour values are strings.
     *
     * @param  array<mixed>  $palette
     * @return array<string, string>|null
     */
    private function stringPalette(array $palette): ?array
    {
        $stringPalette = [];

        foreach ($palette as $name => $color) {
            if (! is_string($name) || ! is_string($color)) {
                return null;
            }

            $stringPalette[$name] = $color;
        }

        return $stringPalette;
    }
}
