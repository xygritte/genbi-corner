# Panduan Pengerjaan Web BI Corner UNIDA Gontor

Dokumen ini menjadi acuan utama untuk pengembangan, konfigurasi, pengujian, dan serah terima BI Corner. Perbarui dokumen ini setiap kali arsitektur, sumber data, atau alur kerja proyek berubah.

## 1. Tujuan dan ruang lingkup

BI Corner adalah aplikasi web organisasi untuk:
- Menampilkan beranda dan informasi organisasi.
- Menampilkan struktur pengurus secara publik.
- Menyediakan transparansi keuangan yang hanya dapat diakses anggota dan admin.
- Mengautentikasi pengguna melalui Google.
- Memberikan role anggota secara otomatis kepada pengguna yang mendaftar melalui Google.

Tidak ada halaman admin khusus di dalam web. Pengelolaan data organisasi dilakukan melalui Google Sheets, sedangkan pengelolaan role dilakukan melalui Supabase.

## 2. Teknologi

| Teknologi | Fungsi |
|---|---|
| Node.js 22 | Lingkungan pengembangan lokal |
| Next.js 16.5.3 (App Router, folder `src/`) | Routing, Server Component, Server Action, dan server rendering |
| React 19.3.1 | Antarmuka |
| Tailwind CSS 4 | Styling |
| Supabase Auth dengan Google | Login dan pendaftaran akun |
| Supabase Postgres | Penyimpanan email dan role pengguna |
| `@supabase/supabase-js`, `@supabase/ssr` | Koneksi dan sesi Supabase |
| Google Sheets API dan `google-auth-library` | Membaca data struktur dan keuangan |
| GitHub Actions | Pemeriksaan lint dan production build |
| Vercel | Hosting dan deployment otomatis dari branch `main` |

## 3. Struktur folder utama

| Lokasi | Fungsi |
|---|---|
| `src/app/page.js` | Beranda |
| `src/app/struktur/page.js` | Halaman struktur organisasi (publik) |
| `src/app/login/page.js` | Halaman daftar/masuk dengan Google |
| `src/app/auth/callback/route.js` | Menukar authorization code Google/Supabase menjadi sesi |
| `src/app/keuangan/page.js` | Halaman transparansi keuangan (anggota dan admin) |
| `src/app/Navbar.js` | Navigasi, tautan sesuai role, dan tombol keluar |
| `src/lib/supabase.js` | Pembuatan Supabase server client |
| `src/lib/akses.js` | Pengambilan email dan role pengguna yang sedang login |
| `src/lib/sheets.js` | Pembacaan data dari Google Sheets |
| `src/lib/organisasi.js` | Pemetaan divisi, kelompok organisasi, dan urutan jabatan |
| `src/proxy.js` | Penyegaran sesi Supabase pada request |
| `SUPABASE_DAFTAR_OTOMATIS.sql` | SQL untuk tabel akses, RLS, fungsi role, dan trigger pendaftaran otomatis |
| `PENGUJIAN.md` | Matriks dan langkah pengujian manual |

Tidak ada folder/halaman admin di web. Jangan membuat halaman admin tanpa keputusan perubahan ruang lingkup.

## 4. Hak akses

| Halaman/fitur | Publik (belum login) | Anggota | Admin |
|---|---:|---:|---:|
| Beranda | Bisa | Bisa | Bisa |
| Struktur organisasi | Bisa | Bisa | Bisa |
| Transparansi keuangan | Tidak | Bisa | Bisa |
| Tombol Edit Google Sheets pada halaman keuangan | Tidak | Tidak | Bisa |

Pemeriksaan akses keuangan dilakukan di server melalui `ambilSesi()`, bukan hanya dengan menyembunyikan tautan di Navbar.

## 5. Login dan pendaftaran Google

### 5.1 Alur pengguna

Tombol di halaman login adalah **Daftar / Masuk dengan Google**.

- Pengguna baru memilih akun Google.
- Supabase Auth membuat akun ketika pengguna pertama kali berhasil login, jika pengaturan pendaftaran pengguna baru di Supabase diaktifkan.
- Trigger database menambahkan email baru ke `public.akses` dengan role `anggota`.
- Pengguna lama yang sudah memiliki role tidak diubah oleh trigger.
- Pengguna tanpa role tidak dapat membuka halaman keuangan.
- Pengguna tidak dapat memilih atau memberikan role admin kepada dirinya sendiri.

Alur ringkas:

```mermaid
flowchart TD
  A[Daftar / Masuk dengan Google] --> B[Supabase Auth]
  B --> C{Akun Google baru?}
  C -- Ya --> D[Trigger auth.users]
  D --> E[Tambahkan email ke public.akses sebagai anggota]
  C -- Tidak --> F[Gunakan akun yang sudah ada]
  E --> G[Callback dan pembuatan sesi]
  F --> G
  G --> H{Role tersedia?}
  H -- Anggota atau Admin --> I[Halaman Keuangan]
  H -- Tidak --> J[Akses keuangan ditolak]
```

### 5.2 Tabel akses dan role

Tabel Supabase `public.akses` memiliki kolom:

| Kolom | Ketentuan |
|---|---|
| `email` | Primary key, huruf kecil, email Google |
| `role` | Hanya `admin` atau `anggota`; default `anggota` |

Pengelolaan role admin dilakukan secara manual oleh pengelola Supabase melalui Table Editor atau SQL. Jangan pernah memberi role admin melalui form pendaftaran publik.

Contoh memberi role admin:

```sql
update public.akses
set role = 'admin'
where email = lower('email-admin@gmail.com');
```

Contoh mengembalikan akun menjadi anggota:

```sql
update public.akses
set role = 'anggota'
where email = lower('email-anggota@gmail.com');
```

### 5.3 Konfigurasi database satu kali

Jalankan seluruh isi file `SUPABASE_DAFTAR_OTOMATIS.sql` melalui Supabase Dashboard → SQL Editor pada project BI Corner.

SQL tersebut:
- Membuat tabel `public.akses` jika belum ada.
- Mengaktifkan Row Level Security (RLS).
- Mengizinkan pengguna terautentikasi membaca role miliknya sendiri.
- Membuat fungsi `public.peran_saya()` yang dipanggil oleh `src/lib/akses.js`.
- Membuat trigger pada `auth.users` untuk menambahkan pengguna baru sebagai anggota.
- Melakukan backfill untuk pengguna Auth yang sudah ada tetapi belum memiliki baris di `akses`.
- Tidak menimpa role yang sudah tercatat karena menggunakan `ON CONFLICT DO NOTHING`.

Jalankan SQL pada project Supabase yang benar. Jangan menghapus tabel atau fungsi lama sebelum memahami dampaknya.

### 5.4 Pengaturan Supabase Auth

Di Supabase Dashboard → Authentication:

1. Aktifkan provider Google.
2. Isi Client ID dan Client Secret Google OAuth.
3. Aktifkan **Allow new users to sign up**.
4. Nonaktifkan provider Email bila kebijakan aplikasi tetap menggunakan Google saja.
5. Pada URL Configuration, atur Site URL ke domain produksi BI Corner.
6. Tambahkan URL callback aplikasi yang digunakan, misalnya:
   - `https://genbi-corner.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback`

Callback Google Cloud untuk Supabase berbeda dari callback aplikasi. Authorized redirect URI pada Google Cloud memakai URL callback yang ditampilkan di halaman provider Google Supabase, dengan bentuk:

```text
https://<project-ref>.supabase.co/auth/v1/callback
```

Di Google Cloud, Authorized JavaScript origins berisi origin aplikasi, bukan path callback. Contoh origin produksi:

```text
https://genbi-corner.vercel.app
```

Jangan membagikan Client Secret, token, atau kredensial service account.

## 6. Sumber data Google Sheets

BI Corner menggunakan **dua spreadsheet terpisah**. Jangan menganggap data struktur dan keuangan berada dalam file yang sama.

### 6.1 Spreadsheet struktur organisasi

| Properti | Nilai |
|---|---|
| Nama spreadsheet | DATA STRUKTUR |
| Spreadsheet ID | `1yOt4kTQ5lkvo2I4niZWKxizG8xn3ivYr0Fp5rpvl6xE` |
| Tab | `struktur` (huruf kecil) |
| Range yang dibaca aplikasi | `'struktur'!A1:H998` |
| Fungsi pembaca | `ambilStruktur()` pada `src/lib/sheets.js` |

Header pada baris pertama:

```text
NAMA LENGKAP | NIM | PRODI | SEMESTER | KAMPUS | DIVISI | NO WHATSAPP | LINK INSTAGRAM
```

Ketentuan:
- Kolom wajib untuk pemrosesan halaman adalah `NAMA LENGKAP` dan `DIVISI`.
- Data anggota dimulai pada baris kedua.
- Saat integrasi diperiksa pada 30 Desember 2026, spreadsheet berisi 55 baris anggota. Jumlah ini dapat berubah mengikuti pembaruan spreadsheet.
- Aplikasi hanya mengambil nama dan divisi untuk membentuk data tampilan.
- NIM, program studi, semester, kampus, nomor WhatsApp, dan Instagram tidak ditampilkan pada halaman publik.
- Spreadsheet saat ini tidak menyediakan kolom foto atau jabatan terpisah. Karena itu, kartu pengurus tidak menampilkan foto dan jabatan diperoleh dari pemetaan nilai `DIVISI` di `organisasi.js`.
- Jangan menambahkan, menghapus, atau memindahkan kolom tanpa memperbarui dan menguji kode pembacanya.

Tautan sumber: [DATA STRUKTUR](https://docs.google.com/spreadsheets/d/1yOt4kTQ5lkvo2I4niZWKxizG8xn3ivYr0Fp5rpvl6xE/edit).

### 6.2 Spreadsheet keuangan

| Properti | Nilai |
|---|---|
| Spreadsheet ID | Dibaca dari environment variable `GOOGLE_SHEET_ID` |
| Tab | `Keuangan` |
| Range yang dibaca aplikasi | `Keuangan!A2:G` |
| Fungsi pembaca | `ambilKeuangan()` pada `src/lib/sheets.js` |

Urutan kolom harus tetap:

```text
NO | Nama Acara | Uang Terpakai | Budget dari BAK | Persentase Terpakai | Sisa | Status
```

Persentase terpakai dan sisa dihitung ulang oleh web. Nilai persentase dan sisa dari spreadsheet tidak digunakan sebagai hasil akhir perhitungan halaman.

Tombol **Edit di Google Sheets** ditampilkan hanya untuk role admin dan mengarah ke spreadsheet yang ID-nya berasal dari `GOOGLE_SHEET_ID`.

### 6.3 Izin spreadsheet

Kedua spreadsheet harus dibagikan kepada email service account yang nilainya disimpan pada `GOOGLE_CLIENT_EMAIL`, minimal sebagai **Viewer**.

- Spreadsheet keuangan: admin yang mengelola anggaran harus diberi akses Editor secara terpisah.
- Spreadsheet struktur: pengelola data pengurus harus diberi akses Editor secara terpisah.
- Role admin di Supabase tidak otomatis memberikan izin Editor pada Google Sheets.
- Jangan mengubah spreadsheet menjadi akses publik hanya untuk memperbaiki error integrasi.

### 6.4 Pemetaan kelompok dan jabatan

Nilai kolom `DIVISI` pada spreadsheet struktur dipetakan oleh `src/lib/organisasi.js`:

| Nilai `DIVISI` | Kelompok yang tampil | Jabatan yang tampil |
|---|---|---|
| `CHAIRPERSON` | BPH | Chairperson |
| `VICE CHAIRPERSON` | BPH | Vice Chairperson |
| `GENERAL SECRETARY` | BPH | General Secretary |
| `TREASURER` | BPH | Treasurer |
| `MANAGEMENT ORGANIZER` | BPH | Management Organizer |
| `PUBLIC RELATION` | Public Relation | Anggota |
| `EVENT ORGANIZER` | Event Organizer | Anggota |
| `PDD` | Publication Documentation & Design | Anggota |

Nilai divisi yang tidak dikenali masuk ke kelompok **Lainnya**. Perubahan pemetaan harus dilakukan di `src/lib/organisasi.js`.

## 7. Environment variables dan kredensial

Variabel berikut harus tersedia pada environment Vercel Production dan pada `.env.local` untuk pengembangan lokal:

| Variabel | Fungsi |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key Supabase |
| `GOOGLE_SHEET_ID` | ID spreadsheet keuangan |
| `GOOGLE_CLIENT_EMAIL` | Email service account Google |
| `GOOGLE_PRIVATE_KEY` | Private key service account Google |

Catatan:
- ID spreadsheet struktur saat ini ditetapkan langsung di `src/lib/sheets.js`, terpisah dari `GOOGLE_SHEET_ID`.
- Client ID dan Client Secret OAuth Google disimpan di Supabase → Authentication → Providers → Google, bukan sebagai environment variable Vercel pada implementasi ini.
- Pada Vercel, simpan `GOOGLE_PRIVATE_KEY` sebagai Secret. Kode mendukung private key dengan newline asli maupun karakter `\\n` yang dikonversi menjadi newline.
- Jika environment variable di Vercel diubah, buat deployment baru/redeploy agar perubahan digunakan.
- Jangan commit `.env.local`, file JSON service account, private key, Client Secret, atau token ke GitHub.

## 8. Tampilan dan perilaku halaman

- Tema terang dengan latar dominan putih.
- Warna utama biru dongker `#002f48` dan aksen merah `#c11320`.
- Font utama mengikuti konfigurasi font Jost pada layout.
- Halaman struktur mengelompokkan kartu berdasarkan kelompok organisasi dan mengurutkan jabatan menggunakan `URUTAN`.
- Kartu struktur saat ini menampilkan jabatan hasil pemetaan dan nama anggota. Foto tidak tampil karena sumber data struktur belum menyediakan kolom foto.
- Halaman keuangan menampilkan ringkasan budget, uang terpakai, sisa, serta tabel yang menyesuaikan layar kecil dan lebar.

## 9. Pengujian

### 9.1 Pemeriksaan kode

Jalankan dari root repository:

```bash
npm ci
npm run lint
npm run build
npm run dev
```

GitHub Actions menjalankan instalasi dependensi, ESLint, dan Next.js production build. Build yang berhasil belum membuktikan bahwa OAuth, database, dan Google Sheets berfungsi dengan kredensial sebenarnya.

### 9.2 Matriks pengujian manual

| Skenario | Beranda | Struktur | Keuangan | Edit Sheets |
|---|---|---|---|---|
| Pengunjung belum login | Bisa | Bisa | Dialihkan ke login | Tidak ada |
| Pengguna Google baru | Bisa | Bisa | Bisa sebagai anggota setelah trigger aktif | Tidak ada |
| Anggota terdaftar | Bisa | Bisa | Bisa | Tidak ada |
| Admin terdaftar | Bisa | Bisa | Bisa | Ada |

Pengujian tambahan:
- Pastikan akun Google baru otomatis muncul di `public.akses` dengan role `anggota`.
- Pastikan akun admin tidak berubah role setelah trigger pendaftaran dijalankan.
- Pastikan pengguna tanpa role tidak dapat membuka halaman keuangan.
- Pastikan struktur menampilkan data dari spreadsheet struktur yang benar.
- Pastikan data pribadi seperti NIM, prodi, semester, kampus, nomor WhatsApp, dan Instagram tidak muncul pada HTML halaman publik.
- Uji halaman pada layar kecil dan layar lebar.
- Uji kembali halaman setelah perubahan data pada Google Sheets.

### 9.3 Diagnosis error Google Sheets

| Pesan error | Hal yang diperiksa |
|---|---|
| Konfigurasi Google Sheets belum lengkap | Environment variable service account dan spreadsheet ID |
| `403 Forbidden` | Service account belum dibagikan sebagai Viewer pada spreadsheet yang sedang dibaca |
| `404 Not Found` | Spreadsheet ID salah atau file tidak tersedia bagi service account |
| `Unable to parse range` | Nama tab dan format A1 range yang diminta kode |
| Header wajib tidak ditemukan | Ejaan header dan posisi kolom spreadsheet |

Gunakan Vercel → Project → Logs untuk membaca Runtime Logs. Jangan menyalin atau membagikan nilai rahasia dari log.

## 10. Alur perubahan proyek

Semua perubahan rutin dikerjakan langsung pada branch `main`, sesuai keputusan pengelola proyek.

1. Tarik perubahan terbaru: `git pull origin main`.
2. Instal dependensi bila diperlukan: `npm ci`.
3. Jalankan lokal: `npm run dev`.
4. Uji perilaku halaman publik, anggota, dan admin.
5. Jalankan `npm run lint` dan `npm run build`.
6. Commit dan push ke branch utama:

```bash
git add .
git commit -m "Deskripsi perubahan"
git push origin main
```

7. Periksa GitHub Actions dan deployment Production di Vercel.
8. Buka domain produksi dan uji alur yang terdampak.

Push ke `main` memicu deployment otomatis Vercel. Jangan menyatakan perubahan selesai sebelum status deployment siap dan fitur yang diubah telah diuji.

## 11. Serah terima dan keamanan operasional

- Akun GitHub, Vercel, Supabase, Google Cloud, dan Google Sheets harus berada di bawah kendali organisasi.
- Perbarui daftar role di tabel `public.akses` ketika terjadi pergantian pengurus.
- Perbarui daftar Editor pada masing-masing spreadsheet ketika pengelola data berganti.
- Rotasi kredensial service account dan OAuth bila akses pengurus lama dicabut atau rahasia terpapar.
- Simpan cadangan data penting sebelum mengubah struktur spreadsheet atau database.
- Proyek Supabase paket gratis dapat dijeda jika lama tidak aktif; periksa status project bila autentikasi atau API mendadak tidak tersedia.
- Jangan menghapus tabel, trigger, fungsi, atau konfigurasi produksi tanpa pemeriksaan dampak dan cadangan.

## 12. Referensi proyek

- Repository: [xygritte/genbi-corner](https://github.com/xygritte/genbi-corner)
- Website: [genbi-corner.vercel.app](https://genbi-corner.vercel.app)
- Spreadsheet struktur: [DATA STRUKTUR](https://docs.google.com/spreadsheets/d/1yOt4kTQ5lkvo2I4niZWKxizG8xn3ivYr0Fp5rpvl6xE/edit)
- SQL pendaftaran otomatis: [SUPABASE_DAFTAR_OTOMATIS.sql](https://github.com/xygritte/genbi-corner/blob/main/SUPABASE_DAFTAR_OTOMATIS.sql)
- Panduan pengujian: [PENGUJIAN.md](https://github.com/xygritte/genbi-corner/blob/main/PENGUJIAN.md)
