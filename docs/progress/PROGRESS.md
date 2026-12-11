# Project Progress Log

## 2026-12-11 — Template Nota Cetak dan WhatsApp terpisah

- Halaman Profil Perusahaan & Nota menyediakan tab Nota Cetak (HTML) dan Nota WhatsApp (teks), masing-masing dengan variabel dan preview draf. Pengaturan lama menyediakan isi awal WhatsApp dari template lama.
- Perubahan mencakup `ReceiptService`, request dan controller profil, editor dan preview, serta tes snapshot penjualan. Sebanyak 59 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

## 2026-12-11 — Lebar halaman Profil Perusahaan & Nota

- Form di `shop-profile.tsx` memakai seluruh lebar area konten Office dengan padding standar. TypeScript dan ESLint untuk halaman terkait lulus.

## 2026-12-11 — Preview nota di samping editor

- Tab Desain Nota menampilkan preview otomatis di kanan editor dan daftar variabel di bawah editor. Pada layar kecil, preview berada setelah editor dan variabel.
- Perubahan ada di `shop-profile.tsx` dan `ReceiptPreview`. Tes endpoint preview, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

## 2026-12-11 — Layout profil perusahaan dan preview nota

- Pengaturan memakai tab Profil Perusahaan dan Desain Nota. Panel variabel menyisipkan placeholder di posisi kursor, sementara modal preview merender draf nota dan teks WhatsApp dengan data contoh.
- File utama mencakup halaman `shop-profile.tsx`, `ReceiptContent`, endpoint preview terotorisasi, dan renderer bersama di `ReceiptService`.
- Sebanyak 57 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

## 2026-12-11 — Form barang dan direktori pelanggan

- Stok Barang memakai label Kode Barang, deskripsi, Harga Modal per unit, dan kartu lampiran foto dengan pratinjau, status, serta tindakan hapus atau batalkan.
- Office memiliki halaman Pelanggan dengan pencarian, pengurutan, pagination, filter arsip, dan CRUD biodata. Autocomplete Kasir memakai direktori ini. Migrasi mengimpor kontak dari transaksi selesai.
- File utama mencakup `InventoryForm`, `InventoryPhotos`, `Attachment`, `CustomerController`, `CustomerService`, halaman pelanggan, dua migrasi, dan tes fitur barang serta pelanggan.
- Migrasi dan izin pelanggan diterapkan ke SQLite lokal. Sebanyak 56 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

## 2026-12-11 — Submenu Laporan Office

- Sidebar mengelompokkan Laporan Penjualan dan Laporan Keuangan Perusahaan di bawah Laporan. Setiap tautan mengikuti izin aksesnya.
- Perubahan ada di `app-sidebar.tsx`. TypeScript, ESLint untuk sidebar, dan build Vite lulus.

## 2026-12-11 — Autocomplete pelanggan kasir

- Kasir dapat mencari nama atau nomor WhatsApp dari transaksi selesai dan memilih saran untuk mengisi kedua kolom. Data pelanggan baru tersedia setelah transaksi berhasil.
- Implementasi mencakup `CashierCustomerFields`, `CustomerLookupRequest`, `SalesCatalogService`, dan rute dengan izin `sales.create`. Pencarian menggunakan riwayat penjualan.
- Sebanyak 53 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

## 2026-12-11 — Foto SKU butik

- Foto dapat ditambah dan dihapus dari Stok Barang. Setiap SKU mendukung hingga lima foto privat dalam format JPG, PNG, atau WebP, maksimal 1 MB per foto.
- Implementasi mencakup `StorageService`, `InventoryService`, `SaveVariantRequest`, migrasi `add_photo_paths_to_product_variants_table`, tabel inventaris Office, dan `BoutiqueSalesTest.php`.
- Migrasi aditif sudah diterapkan ke SQLite lokal. Sebanyak 52 tes PHP, Pint, PHPStan level 10, TypeScript, ESLint untuk file terkait, dan build Vite lulus.

## 2026-12-09 — Pengeluaran dan laporan keuangan butik

- Status selesai.
- Office kini dapat mencatat dan mengarsipkan pengeluaran serta mencetak ringkasan atau rincian penerimaan dan pengeluaran yang difilter.
- File utama mencakup migrasi `create_expenses_table`, `ExpenseService`, `FinancialReportService`, halaman Office keuangan, seeder izin, dan `FinancialReportTest.php`.
- Verifikasi mencakup 51 tes PHP dengan SQLite, 33 tes Node, Pint, PHPStan level 10, ESLint, TypeScript, dan build Vite. Selisih dihitung dari penerimaan penjualan dan pengeluaran operasional. Harga pokok penjualan berada di luar cakupan.

## 2026-12-08 — Migrasi untuk instalasi baru

- Status: Selesai
- Ringkasan: Menghapus jalur rename karena proyek belum berjalan. Skema butik dibuat oleh empat migrasi, masing-masing untuk satu tabel.
- File utama: Migrasi `2035_01_01_000003` hingga `000006`, `BoutiqueSalesTest.php`, dan panduan POS butik.
- Verifikasi: 48 tes PHP, Pint, dan PHPStan level 10 lulus.

## 2026-12-08 — Penamaan fitur butik dan pemisahan migrasi

- Status: Selesai
- Ringkasan: Stok, kasir, laporan, dan profil perusahaan memakai URL langsung di Office. Empat migrasi membuat masing-masing tabel dan menangani penggantian nama dari skema gabungan sebelumnya.
- File utama: `src/routes/web.php`, migration `2035_01_01_000004` hingga `000008`, dan `BoutiqueSalesTest.php`.
- Verifikasi: Tes upgrade SQLite mencakup data penjualan, stok, pengaturan, izin, dan referensi log aktivitas.

## 2026-12-08 — POS butik

- Status: Selesai
- Ringkasan: Menambahkan stok per SKU dan ukuran, kasir multi-barang, pilihan pembayaran, nota HTML dan WhatsApp, profil perusahaan, dashboard, serta laporan penjualan di Office.
- File utama: Migrasi POS, controller dan layanan POS, kebijakan akses, seeder izin, halaman Office POS, serta pengujian `PosManagementTest.php`.
- Verifikasi: 48 tes PHP, 33 tes Node, Pint, PHPStan level 10, ESLint, TypeScript, dan build Vite lulus. Pengiriman di WhatsApp dan PostgreSQL produksi belum diuji.

## 2026-12-07 — Deployment environment examples

- Status: ✅ Done
- Summary: Separated local and deployment environment examples. The application-level example remains suitable for local SQLite development, while the root Docker example now uses production-safe defaults, PostgreSQL connection placeholders, HTTPS session settings, and replaceable administrator secrets.
- Files touched: root `.env.example`, `src/.env.example`, and `README.md`.
- Notes / follow-ups: Production operators must supply a generated `APP_KEY`, reachable PostgreSQL host, public HTTPS URL, and strong database/admin credentials.

## 2026-12-07 — Starter template cleanup

- Status: ✅ Done
- Summary: Removed the Payment Hub domain, provider integrations, payment API, reconciliation, bespoke deployment references, and stale generated assets. Retained dashboard, Site/Office shells, authentication, user/role/permission RBAC, activity logs, profile/appearance/theme settings, and shared server-side DataTable primitives. Renamed the application to Starter and restored port 8000.
- Files touched: application routes, dashboard and landing pages, navigation and auth layout, permission/role seeders, environment examples, Docker configuration, tests, dependency manifests, and `docs/progress`.
- Notes / follow-ups: Replace the temporary initial-admin authentication behavior when implementing production authentication.
