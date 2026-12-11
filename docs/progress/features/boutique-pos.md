# POS butik

## Status

Diimplementasikan pada 2026-12-08 di area Office.

## Alur

1. Atur nama, alamat, dan telepon toko di **Settings → Profil Perusahaan & Nota**. Template HTML menerima tag pemformatan sederhana tanpa atribut.
2. Buat satu SKU per kombinasi model, warna, dan ukuran di **Stok Barang**. Saat mengubah stok, masukkan selisih dalam pcs. SKU dapat diarsipkan dan dipulihkan. Tambah atau hapus sampai lima foto per SKU. Tabel Stok Barang menampilkan thumbnail yang dapat dibuka dalam tab baru.
3. Di **Kasir**, cari SKU, masukkan jumlah, lalu pilih tunai, QRIS, transfer, atau kartu. Untuk tunai, masukkan uang diterima. Untuk metode lain, kasir mengonfirmasi penerimaan pembayaran sebelum menyimpan.
4. Setelah penyimpanan, cetak nota atau buka percakapan lewat `wa.me` dengan teks terisi. Kasir mengonfirmasi pengiriman di WhatsApp. Nomor lokal dengan awalan 0 dikonversi ke kode negara 62.
5. Di **Laporan Penjualan**, cari nomor nota atau pelanggan dan saring tanggal serta metode bayar. Dashboard menampilkan omzet dan transaksi hari ini serta jumlah SKU aktif dan SKU dengan stok paling banyak 5 pcs. Penjualan yang dibatalkan tetap tercatat dan dikeluarkan dari omzet, dengan stok dikembalikan satu kali.

URL Office mencakup `/office/inventory`, `/office/cashier`, `/office/sales/{sale}`, `/office/sales-report`, dan `/office/shop-profile`.

## Template nota

Variabel profil dan transaksi meliputi `{{nama_perusahaan}}`, `{{alamat_perusahaan}}`, `{{telepon_perusahaan}}`, `{{nomor_nota}}`, `{{tanggal}}`, `{{pelanggan}}`, `{{daftar_barang}}`, `{{total}}`, `{{metode_pembayaran}}`, `{{dibayar}}`, dan `{{kembalian}}`.

Setiap transaksi menyimpan snapshot SKU, ukuran, warna, harga, dan isi nota. Aplikasi menghasilkan nota HTML dan teks WhatsApp dari template yang sama.

## Backend dan izin

- `InventoryController`, `SalesController`, dan `ShopController` berada di `src/app/Http/Controllers/Office`. Operasi bisnis berada di layanan `InventoryService`, `CheckoutService`, `ReceiptService`, dan `SalesCatalogService`.
- Setiap tabel punya migrasi sendiri, yaitu `product_variants`, `sales`, `sale_lines`, dan `shop_settings`. Checkout mengunci SKU, memvalidasi stok dan harga, serta menyimpan transaksi dengan kunci idempotensi per kasir.
- Izin terdaftar di grup `inventory`, `sales`, `sales-reports`, dan `shop-profile`. Kasir bisa membuka nota dari transaksi sendiri. Pengguna dengan izin laporan dapat membuka semua nota. Penghapusan permanen SKU memerlukan izin tersendiri dan hanya berlaku untuk SKU arsip tanpa riwayat penjualan.
- Untuk instalasi baru, gunakan `php artisan migrate --seed` dari `src`. Pada instalasi yang sudah berjalan, jalankan migrasi dan `php artisan db:seed --class=PermissionSeeder`, lalu berikan izin POS ke role melalui Kelola Role. `RoleSeeder` menyinkronkan izin role bawaan ke daftar default dan dapat mengubah penetapan izin yang sudah dikustomisasi.
- Penyesuaian stok, perubahan katalog, penjualan, pembatalan, dan perubahan pengaturan toko tercatat di Log Aktivitas.

## Foto SKU

- Unggahan menerima JPG, PNG, atau WebP dengan ukuran maksimal 1 MB per foto. `StorageService` menyimpan berkas di disk privat Laravel `local`, di bawah `storage/app/private/inventory/photos`. Akses gambar memerlukan izin `inventory.view`.
- Arsip dan pemulihan mempertahankan foto. Perubahan foto tercatat di Log Aktivitas. Berkas yang dilepas dari SKU atau ikut dihapus permanen dibersihkan setelah transaksi database berhasil.
- Migrasi `2035_01_01_000008_add_photo_paths_to_product_variants_table` menambah kolom opsional, sehingga SKU yang sudah ada dapat ditampilkan tanpa foto. Untuk instalasi dalam kontainer, gunakan penyimpanan persisten pada direktori foto agar berkas bertahan saat kontainer diganti.

## Verifikasi

- `src/tests/Feature/Sales/BoutiqueSalesTest.php` mencakup izin, siklus hidup SKU, stok tidak cukup, harga berubah, transaksi multi-SKU, pembayaran tunai dan QRIS, idempotensi, filter laporan, dashboard, snapshot nota dan URL WhatsApp, pembatalan, serta pembatasan HTML.
- 48 tes PHP dengan SQLite in-memory dan 33 tes Node lulus. Pint, PHPStan level 10, ESLint, TypeScript, dan build Vite lulus.
- Pengiriman di perangkat WhatsApp dan checkout pada database PostgreSQL produksi belum diuji. Pembayaran nontunai dan pengembalian dana dicatat atau dikonfirmasi kasir di luar POS.

- 2026-12-11 — Tes foto mencakup unggahan ganda, format dan batas jumlah, izin akses, kepemilikan foto per SKU, penggantian, arsip, pemulihan, dan penghapusan permanen. Sebanyak 52 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file yang diubah, dan build Vite lulus. Migrasi diterapkan pada SQLite lokal.
