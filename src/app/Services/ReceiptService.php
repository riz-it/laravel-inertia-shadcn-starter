<?php

namespace App\Services;

use App\Models\Sale;
use App\Models\SaleLine;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ReceiptService
{
    public const VARIABLES = [
        'nama_perusahaan', 'alamat_perusahaan', 'telepon_perusahaan', 'nomor_nota',
        'tanggal', 'pelanggan', 'daftar_barang', 'total', 'metode_pembayaran', 'dibayar', 'kembalian',
    ];

    private const TAG = '~</?(?:p|div|h[1-4]|strong|b|em|i|ul|ol|li)>|<br\s*/?>~i';

    private const TEMPLATE = <<<'HTML'
<h2>{{nama_perusahaan}}</h2>
<p>{{alamat_perusahaan}}<br>{{telepon_perusahaan}}</p>
<p>Nota {{nomor_nota}}<br>{{tanggal}}<br>Pelanggan: {{pelanggan}}</p>
<p>{{daftar_barang}}</p>
<p><strong>Total: {{total}}</strong><br>Metode: {{metode_pembayaran}}<br>Dibayar: {{dibayar}}<br>Kembalian: {{kembalian}}</p>
<p>Terima kasih sudah berbelanja!</p>
HTML;

    /** @return array{name:string,address:string,phone:string,template:string} */
    public function settings(): array
    {
        $value = DB::table('shop_settings')->where('key', 'profile')->value('value');
        $stored = json_decode(is_string($value) ? $value : '{}', true);
        $defaults = ['name' => 'Butik', 'address' => '', 'phone' => '', 'template' => self::TEMPLATE];

        if (is_array($stored)) {
            foreach ($defaults as $key => $default) {
                $value = $stored[$key] ?? $default;
                $defaults[$key] = is_string($value) ? $value : $default;
            }
        }

        return $defaults;
    }

    /** Stores the profile and receipt template together so a sale sees a consistent version. */
    public function save(string $name, string $address, string $phone, string $template): void
    {
        $this->validateTemplate($template);

        DB::transaction(function () use ($name, $address, $phone, $template): void {
            DB::table('shop_settings')->upsert([
                ['key' => 'profile', 'value' => json_encode(compact('name', 'address', 'phone', 'template'), JSON_THROW_ON_ERROR)],
            ], ['key'], ['value']);

            activity('sales')->log('Profil perusahaan dan template nota diperbarui');
        });
    }

    /**
     * Produces a safe HTML receipt and its plain-text WhatsApp equivalent.
     *
     * @return array{receipt_html:string,receipt_text:string}
     */
    public function render(Sale $sale): array
    {
        $settings = $this->settings();
        $this->validateTemplate($settings['template']);

        $lines = $sale->lines()->orderBy('id')->get()->map(
            fn (SaleLine $line): string => sprintf(
                '%s [%s, %s%s] × %d @ %s = %s',
                $line->name,
                $line->sku,
                $line->size,
                $line->color === '' ? '' : ', '.$line->color,
                $line->quantity,
                $this->rupiah($line->price),
                $this->rupiah($line->quantity * $line->price),
            ),
        )->implode("\n");

        $values = [
            'nama_perusahaan' => $settings['name'],
            'alamat_perusahaan' => $settings['address'],
            'telepon_perusahaan' => $settings['phone'],
            'nomor_nota' => 'POS-'.str_pad((string) $sale->id, 6, '0', STR_PAD_LEFT),
            'tanggal' => $sale->created_at->format('d/m/Y H:i T'),
            'pelanggan' => $sale->customer ?? 'Umum',
            'daftar_barang' => $lines,
            'total' => $this->rupiah($sale->total),
            'metode_pembayaran' => Sale::PAYMENT_METHODS[$sale->payment_method] ?? $sale->payment_method,
            'dibayar' => $this->rupiah($sale->paid),
            'kembalian' => $this->rupiah($sale->paid - $sale->total),
        ];

        $replacements = [];

        foreach ($values as $key => $value) {
            $replacements['{{'.$key.'}}'] = str_replace("\n", '<br>', e($value));
        }

        $html = strtr($settings['template'], $replacements);
        $text = preg_replace('~<br\s*/?>|</(?:p|div|h[1-4]|li|ul|ol)>~i', "\n", $html) ?? $html;
        $text = html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return [
            'receipt_html' => $html,
            'receipt_text' => trim(preg_replace('/\n[\h\r\n]*\n/u', "\n\n", $text) ?? $text),
        ];
    }

    /** Allows simple formatting tags without attributes and known receipt placeholders. */
    private function validateTemplate(string $template): void
    {
        $plain = preg_replace(self::TAG, '', $template) ?? $template;

        if (str_contains($plain, '<') || str_contains($plain, '>')) {
            throw ValidationException::withMessages(['template' => 'Gunakan tag HTML sederhana tanpa atribut.']);
        }

        preg_match_all('/\{\{(.*?)\}\}/s', $plain, $matches);

        if (array_diff($matches[1], self::VARIABLES) !== []) {
            throw ValidationException::withMessages(['template' => 'Ada variabel nota yang tidak dikenali.']);
        }

        if (trim($plain) === '') {
            throw ValidationException::withMessages(['template' => 'Isi template nota diperlukan.']);
        }
    }

    /** Formats whole rupiah amounts consistently in receipts. */
    private function rupiah(int $amount): string
    {
        return 'Rp'.number_format($amount, 0, ',', '.');
    }
}
