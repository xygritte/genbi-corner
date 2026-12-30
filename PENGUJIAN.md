# Panduan Pengujian BI Corner

Semua perubahan aplikasi dikerjakan langsung pada branch `main`.

## 1. Pemeriksaan kode otomatis
GitHub Actions menjalankan:
1. `npm ci`
2. `npm run lint`
3. `npm run build`

Build yang lulus hanya memastikan aplikasi dapat dikompilasi. Login Google dan koneksi layanan eksternal tetap harus diuji dengan konfigurasi sebenarnya.

## 2. Pendaftaran akun Google otomatis
Sistem menyediakan pendaftaran terbuka melalui tombol **Daftar / Masuk dengan Google**.

- Pengguna baru memilih akun Google dan Supabase Auth membuat akun pada login pertama.
- Trigger database otomatis menambahkan email ke tabel `public.akses` dengan role `anggota`.
- Pengguna yang sudah tercatat di tabel `akses` tidak berubah role-nya.
- Akun baru tidak pernah memperoleh role `admin` secara otomatis.
- Akun Google yang sudah ada di Auth sebelum trigger dipasang akan di-backfill sebagai `anggota` jika belum tercatat di `akses`.

### Langkah konfigurasi
1. Buka Supabase Dashboard untuk project BI Corner.
2. Authentication → Sign In / Providers → aktifkan Google dan masukkan Client ID serta Client Secret.
3. Authentication → Settings / General → pastikan **Allow new users to sign up** aktif.
4. Buka SQL Editor dan jalankan seluruh isi file `SUPABASE_DAFTAR_OTOMATIS.sql`.
5. Periksa hasil query terakhir dan pastikan akun administrator yang sudah terdaftar tetap memiliki role `admin`.

File SQL tersebut membuat/memperbarui tabel akses, policy RLS untuk membaca role sendiri, fungsi `peran_saya()`, dan trigger pada `auth.users`.

## 3. Mengatur role admin
Pendaftaran publik hanya menghasilkan role `anggota`. Untuk memberi hak admin, lakukan perubahan secara manual di Supabase Table Editor → `public.akses`:

| email | role |
|---|---|
| email-pengurus@gmail.com | admin |

Jangan membuat formulir publik yang memungkinkan pengguna memilih role admin.

## 4. Konfigurasi Google OAuth
1. Aktifkan provider Google pada Supabase Authentication.
2. Masukkan OAuth Client ID dan Client Secret dari Google Cloud.
3. Tambahkan callback Supabase yang ditampilkan di halaman provider ke Authorized redirect URIs Google Cloud.
4. Tambahkan URL aplikasi seperti `http://localhost:3000/auth/callback` dan `https://genbi-corner.vercel.app/auth/callback` ke Redirect URLs Supabase.
5. Gunakan domain HTTPS Vercel untuk pengujian produksi.

## 5. Google Sheets

BI Corner menggunakan dua spreadsheet terpisah:

| Fungsi | Spreadsheet | Tab |
|---|---|---|
| Keuangan | Dikonfigurasi melalui `GOOGLE_SHEET_ID` | `Keuangan` |
| Struktur organisasi | `1yOt4kTQ5lkvo2I4niZWKxizG8xn3ivYr0Fp5rpvl6xE` | `struktur` |

- Berikan service account `GOOGLE_CLIENT_EMAIL` akses **Viewer** pada kedua spreadsheet.
- Setiap admin organisasi yang perlu mengubah data diberi akses Editor secara terpisah.
- Spreadsheet struktur memiliki header: `NAMA LENGKAP`, `NIM`, `PRODI`, `SEMESTER`, `KAMPUS`, `DIVISI`, `NO WHATSAPP`, `LINK INSTAGRAM`.
- Kode aplikasi memetakan nilai pada kolom `DIVISI` menjadi kelompok dan jabatan. Kolom tambahan lookup pada spreadsheet tidak diperlakukan sebagai data anggota.
- Spreadsheet struktur saat ini tidak memiliki kolom foto; kartu anggota akan menampilkan nama dan jabatan tanpa foto.
- Halaman publik hanya menampilkan nama, kelompok/divisi, dan jabatan. NIM, prodi, semester, kampus, WhatsApp, serta Instagram tidak ditampilkan.
- Jika muncul error 403 dari Google Sheets API, pastikan spreadsheet struktur juga sudah dibagikan kepada service account.

## 6. Variabel lingkungan
Isi di `.env.local` dan Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `GOOGLE_SHEET_ID`
- `GOOGLE_CLIENT_EMAIL`
- `GOOGLE_PRIVATE_KEY`

Jangan commit file rahasia atau service-account JSON.

## 7. Matriks pengujian manual

| Penguji | Beranda | Struktur | Keuangan | Tombol Edit Sheets |
|---|---|---|---|---|
| Pengunjung tanpa login | Bisa | Bisa | Dialihkan ke login | Tidak ada |
| Pengguna Google baru | Bisa | Bisa | Bisa sebagai anggota | Tidak ada |
| Anggota terdaftar | Bisa | Bisa | Bisa | Tidak ada |
| Admin terdaftar | Bisa | Bisa | Bisa | Ada |

Uji dengan akun Google baru yang belum pernah login ke Supabase Auth. Setelah login pertama, pastikan email muncul di `public.akses` dengan role `anggota`.

Pada halaman publik Struktur, pastikan hanya nama, jabatan, divisi, dan foto yang tampil. NIM, prodi, semester, kampus, WhatsApp, dan Instagram tidak boleh tampil.

## 8. Pengujian lokal
```bash
npm ci
npm run lint
npm run build
npm run dev
```

Uji pada layar kecil dan lebar. Periksa GitHub Actions dan deployment Vercel setelah perubahan pada `main`.

## 9. Batas pengujian otomatis
GitHub Actions tidak dapat membuktikan bahwa OAuth, izin spreadsheet, trigger database, atau data organisasi yang sebenarnya sudah benar. Semua itu memerlukan konfigurasi dan pengujian manual di layanan masing-masing.
