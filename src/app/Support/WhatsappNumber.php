<?php

namespace App\Support;

final class WhatsappNumber
{
    /** Converts a local or formatted number to digits with its country code. */
    public static function normalize(string $phone): string
    {
        $phone = preg_replace('/[\s().-]/u', '', $phone) ?? $phone;
        $phone = str_starts_with($phone, '+') ? substr($phone, 1) : $phone;

        return str_starts_with($phone, '0') ? '62'.substr($phone, 1) : $phone;
    }
}
