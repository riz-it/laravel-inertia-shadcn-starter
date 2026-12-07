# Starter

Starter aplikasi Laravel 13 dengan Inertia.js, React, TypeScript, Tailwind CSS, shadcn/ui, Spatie Laravel Permission, dan Spatie Activitylog.

## Fitur bawaan

- Login dan logout tanpa registrasi atau reset password.
- Dashboard Office dan landing page Site yang terpisah.
- Manajemen user, role, dan permission.
- Activity log.
- Pengaturan profile, appearance, dan warna utama.
- Server-side DataTable yang dapat dipakai ulang.

## Menjalankan aplikasi

Source Laravel berada di folder `src`.

```powershell
Set-Location src
Copy-Item .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
npm ci
composer run dev
```

Aplikasi tersedia di `http://localhost:8000`, yaitu port standar `php artisan serve`.

Kredensial awal dikonfigurasi melalui `INITIAL_ADMIN_USERNAME` dan `INITIAL_ADMIN_PASSWORD` di `.env`. Ganti nilai default sebelum dipakai di luar development lokal.

## Quality checks

```powershell
Set-Location src
composer run test
npm run build
```

## Docker

File `.env.example` di root ditujukan untuk deployment Docker dan menggunakan PostgreSQL. Salin menjadi `.env`, isi `APP_KEY`, URL publik, koneksi PostgreSQL, dan kredensial administrator dengan nilai production.

Generate `APP_KEY` dari aplikasi lokal:

```powershell
Set-Location src
php artisan key:generate --show
```

Masukkan hasilnya ke `APP_KEY`, pastikan host PostgreSQL dapat dijangkau dari container, lalu jalankan:

```powershell
docker compose up --build
```

Jalankan migrasi dan seeder setelah container aktif:

```powershell
docker compose exec app php artisan migrate --force
docker compose exec app php artisan db:seed --force
```

Container mengekspos aplikasi pada port `APP_PORT` (default `8000`). Untuk deployment HTTPS, pertahankan `SESSION_SECURE_COOKIE=true` dan set `APP_URL` ke URL publik HTTPS.

`src/.env.example` tetap ditujukan untuk development lokal dengan SQLite; jangan menggunakannya sebagai konfigurasi production.
