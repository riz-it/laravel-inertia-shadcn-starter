# Pelanggan butik

## Alur Office

- **Pelanggan** di `/office/customers` menampilkan nama, nomor HP, dan alamat. Cari lewat ketiga kolom, urutkan hasil, atau beralih antara pelanggan aktif dan arsip. Pencarian, pengurutan, dan pagination berjalan di server.
- Tambahkan atau edit biodata melalui modal. Isi minimal nama atau nomor HP. Nomor lokal dan internasional dinormalisasi sebelum disimpan. Dua kontak dengan nomor yang sama dianggap satu identitas. Kontak tanpa nomor menggunakan nama tanpa membedakan huruf besar dan kecil.
- Kontak dapat diarsipkan, dipulihkan, atau dihapus permanen sesuai izin. Perubahan biodata serta tindakan arsip tercatat dengan referensi pelanggan tanpa menyertakan isi nomor atau alamat di log.

## Kasir dan data lama

- Autocomplete Kasir membaca data pelanggan aktif. Hasil pencarian berisi nama dan nomor. Alamat tersedia di halaman Pelanggan.
- Kasir dapat membuat kontak melalui penjualan yang berhasil. Biodata yang sudah ada dikelola melalui halaman Pelanggan. Nota lama mempertahankan data sesuai saat transaksi dibuat.
- Migrasi `create_customers_table` mengimpor kontak dari transaksi selesai dengan mengambil penjualan terbaru untuk tiap identitas. Transaksi tanpa nama dan nomor dilewati.
- Izin `customers.*` tersedia di PermissionSeeder. Admin bawaan dapat melihat, membuat, mengubah, mengarsipkan, dan memulihkan. Hapus permanen tersedia untuk super-admin secara default. Pada instalasi dengan role yang sudah dikustomisasi, seed PermissionSeeder lalu tetapkan izin pelanggan melalui Kelola Role.

## Verifikasi

- `CustomerManagementTest.php` mencakup otorisasi, validasi, deduplikasi, pencarian, pengurutan, arsip, pemulihan, penghapusan, dan impor transaksi lama. `BoutiqueSalesTest.php` mencakup kontak yang dibuat dan dipakai ulang dari Kasir.
- Sebanyak 56 tes PHP di SQLite, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus. Migrasi dan izin role bawaan sudah diterapkan ke SQLite lokal.
