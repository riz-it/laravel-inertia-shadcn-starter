<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <title>Laporan Keuangan</title>
    <style>
        body { color: #111; font: 14px system-ui, sans-serif; margin: 2rem; }
        h1 { margin-bottom: .25rem; }
        dl { display: grid; grid-template-columns: max-content max-content; gap: .5rem 1rem; }
        dd { margin: 0; text-align: right; }
        table { border-collapse: collapse; width: 100%; margin-top: 1rem; }
        th, td { border-bottom: 1px solid #aaa; padding: .4rem; text-align: left; }
        td:last-child, th:last-child { text-align: right; }
        tr { break-inside: avoid; }
        @media print { button { display: none; } body { margin: 0; } }
    </style>
</head>
<body>
    <button type="button" onclick="window.print()">Cetak</button>
    <h1>Laporan Keuangan</h1>
    <p>{{ $shop }}</p>
    <p>{{ $filters['from'] ?: 'Awal pencatatan' }} – {{ $filters['to'] ?: 'Tanggal terakhir' }}</p>
    @if ($filters['search'] !== '')
        <p>Pencarian {{ $filters['search'] }}</p>
    @endif
    <dl>
        <dt>Penerimaan penjualan</dt><dd>Rp {{ number_format($summary['income'], 0, ',', '.') }}</dd>
        <dt>Pengeluaran operasional</dt><dd>Rp {{ number_format($summary['expenses'], 0, ',', '.') }}</dd>
        <dt>Selisih</dt><dd>Rp {{ number_format($summary['balance'], 0, ',', '.') }}</dd>
    </dl>
    @if ($entries !== null)
        <table>
            <thead><tr><th>Tanggal</th><th>Jenis</th><th>Keterangan</th><th>Nominal</th></tr></thead>
            <tbody>
                @forelse ($entries as $entry)
                    <tr>
                        <td>{{ $entry->entry_date }}</td>
                        <td>{{ $entry->kind === 'sale' ? 'Penjualan' : 'Pengeluaran' }}</td>
                        <td>
                            @if ($entry->kind === 'sale')
                                POS-{{ str_pad((string) $entry->id, 6, '0', STR_PAD_LEFT) }} ·
                            @endif
                            {{ $entry->description }}
                        </td>
                        <td>Rp {{ number_format($entry->amount, 0, ',', '.') }}</td>
                    </tr>
                @empty
                    <tr><td colspan="4">Belum ada catatan untuk filter ini.</td></tr>
                @endforelse
            </tbody>
        </table>
    @endif
</body>
</html>
