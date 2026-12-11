# Keuangan butik

## Alur Office

- **Pengeluaran** di `/office/expenses` mencatat tanggal, keterangan, dan nominal rupiah. Daftarnya mendukung pencarian, filter periode, pengurutan, dan pagination di server. Pengeluaran bisa diedit, diarsipkan, dipulihkan, dan dihapus permanen dengan izin yang sesuai. Perubahan tercatat di Log Aktivitas.
- **Laporan → Laporan Keuangan Perusahaan** di `/office/financial-report` menampilkan penerimaan penjualan selesai, pengeluaran aktif, dan selisih keduanya. Gunakan filter tanggal atau pencarian keterangan, lalu pilih **Cetak ringkasan** atau **Cetak rincian**. Rincian cetak mencakup semua hasil filter, termasuk catatan di halaman berikutnya.
- Penerimaan menggunakan total transaksi setelah memperhitungkan kembalian. Transaksi batal dan pengeluaran arsip dikecualikan. Harga pokok penjualan (HPP) berada di luar cakupan laporan ini.

## Data dan izin

- Migrasi membuat tabel `expenses`. `ExpenseService` menyimpan perubahan pengeluaran dan audit dalam satu transaksi. `FinancialReportService` menggabungkan transaksi dan pengeluaran untuk tampilan serta cetak.
- Izin ada di grup `expenses` dan `financial-reports`. Role admin bawaan memperoleh akses laporan dan pengelolaan pengeluaran, termasuk pemulihan. Penghapusan permanen diberikan ke super-admin secara default.
- Untuk SQLite lokal baru, jalankan `php artisan migrate --seed` dari `src`. Pada instalasi dengan role yang sudah dikustomisasi, jalankan migrasi dan `php artisan db:seed --class=PermissionSeeder`, lalu berikan izin melalui Kelola Role.

## Verifikasi 2026-12-09

- `tests/Feature/Finance/FinancialReportTest.php` mencakup izin, validasi, perubahan dan audit pengeluaran, batas tanggal, transaksi batal, pengeluaran arsip, pagination, dan cetak.
- 51 tes PHP di SQLite, 33 tes Node, Pint, PHPStan level 10, ESLint, TypeScript, dan build Vite lulus. Server Laravel lokal merespons halaman login dengan HTTP 200.
