# POS butik

## Status

Diimplementasikan pada 2026-12-08 di area Office.

## Alur

1. Atur nama, alamat, dan telepon toko di **Settings → Profil Perusahaan & Nota**. Atur HTML cetak pada tab **Nota Cetak** dan isi pesan pada tab **Nota WhatsApp**. Preview di samping masing-masing editor otomatis menampilkan draf dengan data transaksi contoh.
2. Buat satu kode barang per kombinasi model, warna, dan ukuran di **Stok Barang**. Isi deskripsi dan Harga Modal per unit jika tersedia. Saat mengubah stok, masukkan selisih dalam pcs. SKU dapat diarsipkan dan dipulihkan. Tambah atau hapus sampai lima foto per SKU. Tabel Stok Barang menampilkan thumbnail yang dapat dibuka dalam tab baru.
3. Di **Kasir**, cari SKU, masukkan jumlah, lalu pilih tunai, QRIS, transfer, atau kartu. Untuk tunai, masukkan uang diterima. Untuk metode lain, kasir mengonfirmasi penerimaan pembayaran sebelum menyimpan.
4. Setelah penyimpanan, cetak nota atau buka percakapan lewat `wa.me` dengan teks terisi. Kasir mengonfirmasi pengiriman di WhatsApp. Nomor lokal dengan awalan 0 dikonversi ke kode negara 62.
5. Di **Laporan → Laporan Penjualan**, cari nomor nota atau pelanggan dan saring tanggal serta metode bayar. Dashboard menampilkan omzet dan transaksi hari ini serta jumlah SKU aktif dan SKU dengan stok paling banyak 5 pcs. Penjualan yang dibatalkan tetap tercatat dan dikeluarkan dari omzet, dengan stok dikembalikan satu kali.

URL Office mencakup `/office/inventory`, `/office/cashier`, `/office/sales/{sale}`, `/office/sales-report`, dan `/office/shop-profile`.

## Pelanggan di kasir

Ketik minimal dua karakter pada kolom nama pelanggan atau nomor WhatsApp untuk mencari direktori pelanggan. Memilih saran mengisi nama dan nomor sekaligus. Kasir bisa mengisi data pelanggan baru secara manual atau membiarkan kedua kolom kosong. Penjualan yang berhasil menyimpan kontak baru ke direktori.

Pencarian memakai izin kasir dan mengembalikan hingga delapan saran dari pelanggan aktif. Profil yang sudah dikelola dipertahankan, dan nota menyimpan biodata sesuai transaksi saat dibuat. Pengelolaan biodata tersedia di **Office → Pelanggan**.

## Template nota

Variabel profil dan transaksi meliputi `{{nama_perusahaan}}`, `{{alamat_perusahaan}}`, `{{telepon_perusahaan}}`, `{{nomor_nota}}`, `{{tanggal}}`, `{{pelanggan}}`, `{{daftar_barang}}`, `{{total}}`, `{{metode_pembayaran}}`, `{{dibayar}}`, dan `{{kembalian}}`.

Setiap transaksi menyimpan snapshot SKU, ukuran, warna, harga, dan isi nota. Aplikasi menghasilkan nota HTML dan teks WhatsApp dari template masing-masing. Pengaturan lama menyediakan draf awal WhatsApp dari template HTML yang tersimpan.

Variabel di bawah editor menyisipkan placeholder di posisi kursor. Preview di kanan tiap editor menampilkan format yang sedang disunting dari draf profil dan template tanpa menyimpan pengaturan. Pada layar kecil, preview ditampilkan setelah editor dan variabel.

## Backend dan izin

- `InventoryController`, `SalesController`, dan `ShopController` berada di `src/app/Http/Controllers/Office`. Operasi bisnis berada di layanan `InventoryService`, `CheckoutService`, `ReceiptService`, dan `SalesCatalogService`.
- Setiap tabel punya migrasi sendiri, yaitu `product_variants`, `sales`, `sale_lines`, dan `shop_settings`. Checkout mengunci SKU, memvalidasi stok dan harga, serta menyimpan transaksi dengan kunci idempotensi per kasir.
- Izin terdaftar di grup `inventory`, `sales`, `sales-reports`, dan `shop-profile`. Kasir bisa membuka nota dari transaksi sendiri. Pengguna dengan izin laporan dapat membuka semua nota. Penghapusan permanen SKU memerlukan izin tersendiri dan hanya berlaku untuk SKU arsip tanpa riwayat penjualan.
- Untuk instalasi baru, gunakan `php artisan migrate --seed` dari `src`. Pada instalasi yang sudah berjalan, jalankan migrasi dan `php artisan db:seed --class=PermissionSeeder`, lalu berikan izin POS ke role melalui Kelola Role. `RoleSeeder` menyinkronkan izin role bawaan ke daftar default dan dapat mengubah penetapan izin yang sudah dikustomisasi.
- Penyesuaian stok, perubahan katalog, penjualan, pembatalan, dan perubahan pengaturan toko tercatat di Log Aktivitas.

## Foto SKU

- Unggahan menerima JPG, PNG, atau WebP dengan ukuran maksimal 1 MB per foto. `StorageService` menyimpan berkas di disk privat Laravel `local`, di bawah `storage/app/private/inventory/photos`. Akses gambar memerlukan izin `inventory.view`. Form memakai kartu Attachment untuk menampilkan pratinjau, nama, status unggah, dan tindakan per foto.
- Arsip dan pemulihan mempertahankan foto. Perubahan foto tercatat di Log Aktivitas. Berkas yang dilepas dari SKU atau ikut dihapus permanen dibersihkan setelah transaksi database berhasil.
- Migrasi `2035_01_01_000008_add_photo_paths_to_product_variants_table` menambah kolom opsional, sehingga SKU yang sudah ada dapat ditampilkan tanpa foto. Untuk instalasi dalam kontainer, gunakan penyimpanan persisten pada direktori foto agar berkas bertahan saat kontainer diganti.

## Verifikasi

- `src/tests/Feature/Sales/BoutiqueSalesTest.php` mencakup izin, siklus hidup SKU, stok tidak cukup, harga berubah, transaksi multi-SKU, pembayaran tunai dan QRIS, idempotensi, filter laporan, dashboard, snapshot nota dan URL WhatsApp, pembatalan, serta pembatasan HTML.
- 48 tes PHP dengan SQLite in-memory dan 33 tes Node lulus. Pint, PHPStan level 10, ESLint, TypeScript, dan build Vite lulus.
- Pengiriman di perangkat WhatsApp dan checkout pada database PostgreSQL produksi belum diuji. Pembayaran nontunai dan pengembalian dana dicatat atau dikonfirmasi kasir di luar POS.

- 2026-12-11 — Tes foto mencakup unggahan ganda, format dan batas jumlah, izin akses, kepemilikan foto per SKU, penggantian, arsip, pemulihan, dan penghapusan permanen. Sebanyak 52 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file yang diubah, dan build Vite lulus. Migrasi diterapkan pada SQLite lokal.

- 2026-12-11 — Tes autocomplete mencakup akses kasir, pencarian nama dan nomor berformat, pelanggan tanpa nomor, deduplikasi, transaksi batal, dan penggunaan ulang saat checkout. Sebanyak 53 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

- 2026-12-11 — Form barang memakai label Kode Barang dan menyimpan deskripsi serta harga modal opsional. Deskripsi bisa dicari dari Stok Barang. Harga modal tersedia di inventaris. Sebanyak 56 tes PHP dan pemeriksaan format, tipe, lint, serta build lulus.

- 2026-12-11 — Tes preview mencakup izin, draf yang belum disimpan, data contoh, hasil HTML dan WhatsApp, serta penolakan markup atau variabel invalid. Sebanyak 57 tes PHP dan pemeriksaan format, tipe, lint, serta build lulus.

- 2026-12-11 — Nota cetak dan WhatsApp memakai template terpisah. Tes mencakup preview per format, fallback pengaturan lama, validasi WhatsApp, serta snapshot nota saat checkout. Sebanyak 59 tes PHP dan pemeriksaan format, tipe, lint, serta build lulus.
