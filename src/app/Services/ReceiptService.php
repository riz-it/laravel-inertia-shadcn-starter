<?php

namespace App\Services;

use App\Models\Sale;
use App\Models\SaleLine;
use Illuminate\Support\Facades\Date;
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

    /**
     * Loads both templates and derives editable WhatsApp text from legacy HTML.
     *
     * @return array{name:string,address:string,phone:string,template:string,whatsapp_template:string}
     */
    public function settings(): array
    {
        return $this->resolveSettings($this->storedProfile());
    }

    /**
     * Applies defaults to a decoded profile.
     *
     * @param  array<array-key, mixed>  $stored
     * @return array{name:string,address:string,phone:string,template:string,whatsapp_template:string}
     */
    private function resolveSettings(array $stored): array
    {
        $template = $stored['template'] ?? null;
        $template = is_string($template) ? $template : self::TEMPLATE;
        $whatsapp = $stored['whatsapp_template'] ?? null;
        $settings = ['name' => 'Butik', 'address' => '', 'phone' => ''];

        foreach ($settings as $key => $default) {
            $value = $stored[$key] ?? $default;
            $settings[$key] = is_string($value) ? $value : $default;
        }

        return [
            ...$settings,
            'template' => $template,
            'whatsapp_template' => is_string($whatsapp) ? $whatsapp : $this->htmlToText($template),
        ];
    }

    /** Stores company details and both receipt templates in one profile. */
    public function save(string $name, string $address, string $phone, string $template, ?string $whatsappTemplate = null): void
    {
        $this->validatePrintTemplate($template);

        if ($whatsappTemplate !== null) {
            $this->validateVariables($whatsappTemplate, 'whatsapp_template');
        }

        DB::transaction(function () use ($name, $address, $phone, $template, $whatsappTemplate): void {
            $storedWhatsapp = $this->storedProfile(lock: true)['whatsapp_template'] ?? null;
            $whatsapp = $whatsappTemplate ?? (is_string($storedWhatsapp) ? $storedWhatsapp : null);
            $profile = compact('name', 'address', 'phone', 'template');

            if ($whatsapp !== null) {
                $profile['whatsapp_template'] = $whatsapp;
            }

            DB::table('shop_settings')->upsert([
                ['key' => 'profile', 'value' => json_encode($profile, JSON_THROW_ON_ERROR)],
            ], ['key'], ['value']);

            activity('sales')->log('Profil perusahaan dan template nota diperbarui');
        });
    }

    /**
     * Reads the persisted profile, optionally locking it during a legacy update.
     *
     * @return array<array-key, mixed>
     */
    private function storedProfile(bool $lock = false): array
    {
        $query = DB::table('shop_settings')->where('key', 'profile');

        if ($lock) {
            $query->lockForUpdate();
        }

        $value = $query->value('value');
        $stored = json_decode(is_string($value) ? $value : '{}', true);

        return is_array($stored) ? $stored : [];
    }

    /**
     * Produces print and WhatsApp snapshots from their individual templates.
     *
     * @return array{receipt_html:string,receipt_text:string}
     */
    public function render(Sale $sale): array
    {
        $stored = $this->storedProfile();
        $settings = $this->resolveSettings($stored);
        $whatsapp = $stored['whatsapp_template'] ?? null;
        $lines = $sale->lines()->orderBy('id')->get()->map(
            fn (SaleLine $line): string => $this->formatLine($line->name, $line->sku, $line->size, $line->color, $line->quantity, $line->price),
        )->implode("\n");

        return $this->renderTemplates($settings['template'], is_string($whatsapp) ? $whatsapp : null, [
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
        ]);
    }

    /**
     * Renders the unsaved draft with fictional transaction data.
     *
     * @return array{receipt_html:string,receipt_text:string}
     */
    public function preview(string $name, string $address, string $phone, string $template, ?string $whatsappTemplate = null, string $channel = ''): array
    {
        $values = [
            'nama_perusahaan' => $name,
            'alamat_perusahaan' => $address,
            'telepon_perusahaan' => $phone,
            'nomor_nota' => 'POS-000001',
            'tanggal' => Date::now()->format('d/m/Y H:i T'),
            'pelanggan' => 'Pelanggan Contoh',
            'daftar_barang' => implode("\n", [
                $this->formatLine('Blus Linen', 'BLUS-M', 'M', 'Putih', 1, 110000),
                $this->formatLine('Hijab Voal', 'HIJ-REG', 'Reguler', 'Krem', 2, 25000),
            ]),
            'total' => $this->rupiah(160000),
            'metode_pembayaran' => Sale::PAYMENT_METHODS['cash'],
            'dibayar' => $this->rupiah(200000),
            'kembalian' => $this->rupiah(40000),
        ];

        if ($channel === 'whatsapp') {
            return ['receipt_html' => '', 'receipt_text' => $this->renderWhatsapp($whatsappTemplate ?? '', $values)];
        }

        return $this->renderTemplates($template, $whatsappTemplate, $values);
    }

    /**
     * Renders safe HTML and plain text using the same underlying transaction values.
     *
     * @param  array<string, string>  $values
     * @return array{receipt_html:string,receipt_text:string}
     */
    private function renderTemplates(string $template, ?string $whatsappTemplate, array $values): array
    {
        $this->validatePrintTemplate($template);
        $htmlReplacements = [];

        foreach ($values as $key => $value) {
            $htmlReplacements['{{'.$key.'}}'] = str_replace("\n", '<br>', e($value));
        }

        $html = strtr($template, $htmlReplacements);

        return [
            'receipt_html' => $html,
            'receipt_text' => $whatsappTemplate === null ? $this->htmlToText($html) : $this->renderWhatsapp($whatsappTemplate, $values),
        ];
    }

    /**
     * Substitutes plain-text values while retaining WhatsApp formatting and line breaks.
     *
     * @param  array<string, string>  $values
     */
    private function renderWhatsapp(string $template, array $values): string
    {
        $this->validateVariables($template, 'whatsapp_template');
        $replacements = [];

        foreach ($values as $key => $value) {
            $replacements['{{'.$key.'}}'] = $value;
        }

        return trim(strtr($template, $replacements));
    }

    /** Converts existing print HTML to the equivalent legacy WhatsApp text. */
    private function htmlToText(string $html): string
    {
        $text = preg_replace('~<br\s*/?>|</(?:p|div|h[1-4]|li|ul|ol)>~i', "\n", $html) ?? $html;
        $text = html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim(preg_replace('/\n[\h\r\n]*\n/u', "\n\n", $text) ?? $text);
    }

    /** Allows simple print tags without attributes and known receipt placeholders. */
    private function validatePrintTemplate(string $template): void
    {
        $plain = preg_replace(self::TAG, '', $template) ?? $template;

        if (str_contains($plain, '<') || str_contains($plain, '>')) {
            throw ValidationException::withMessages(['template' => 'Gunakan tag HTML sederhana tanpa atribut.']);
        }

        $this->validateVariables($plain, 'template');
    }

    /** Checks that a template has content and all placeholders are supported. */
    private function validateVariables(string $template, string $field): void
    {
        if (trim($template) === '') {
            throw ValidationException::withMessages([$field => 'Isi template nota diperlukan.']);
        }

        preg_match_all('/\{\{(.*?)\}\}/s', $template, $matches);

        if (array_diff($matches[1], self::VARIABLES) !== []) {
            throw ValidationException::withMessages([$field => 'Ada variabel nota yang tidak dikenali.']);
        }
    }

    /** Formats a purchased item consistently in real receipts and draft previews. */
    private function formatLine(string $name, string $sku, string $size, string $color, int $quantity, int $price): string
    {
        return sprintf(
            '%s [%s, %s%s] × %d @ %s = %s',
            $name,
            $sku,
            $size,
            $color === '' ? '' : ', '.$color,
            $quantity,
            $this->rupiah($price),
            $this->rupiah($quantity * $price),
        );
    }

    /** Formats whole rupiah amounts consistently in receipts. */
    private function rupiah(int $amount): string
    {
        return 'Rp'.number_format($amount, 0, ',', '.');
    }
}
