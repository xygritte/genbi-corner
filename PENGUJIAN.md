# Panduan Pengujian BI Corner

Jalankan pengujian pada branch `migration/google-auth-sheets`, bukan langsung pada `main`.

## 1. Pemeriksaan kode otomatis
GitHub Actions menjalankan:
1. `npm ci`
2. `npm run lint`
3. `npm run build`

Build yang lulus hanya memastikan aplikasi dapat dikompilasi. Login Google dan koneksi layanan eksternal tetap harus diuji dengan konfigurasi sebenarnya.

## 2. Konfigurasi Supabase
Di Supabase SQL Editor, buat tabel akses dan fungsi role:

```sql
create table public.akses (
  email text primary key check (email = lower(email)),
  role text not null default 'anggota' check (role in ('admin','anggota'))
);

alter table public.akses enable row level security;

create function public.peran_saya() returns text
language sql stable security definer set search_path = '' as $$
  select role
  from public.akses
  where email = lower(auth.jwt() ->> 'email')
$$;
```

Tambahkan email Google admin dan anggota lewat Table Editor → tabel `akses`. Pastikan email menggunakan huruf kecil. Jangan membuat policy yang membuka tabel ini untuk browser.

## 3. Konfigurasi Google OAuth
1. Aktifkan provider Google pada Supabase Authentication.
2. Masukkan OAuth Client ID dan Client Secret dari Google Cloud.
3. Tambahkan Callback URL yang ditampilkan Supabase ke Authorized redirect URIs di Google Cloud.
4. Aktifkan pendaftaran pengguna Google dan nonaktifkan provider Email.
5. Tambahkan `http://localhost:3000/auth/callback` dan `https://genbi-corner.vercel.app/auth/callback` ke Redirect URLs Supabase.

## 4. Konfigurasi Google Sheets
- Spreadsheet tetap Restricted.
- Service account diberi akses Viewer.
- Admin organisasi diberi akses Editor secara terpisah.
- Tab `Keuangan` memakai kolom sesuai panduan proyek.
- Tab `Struktur` memakai header `NAMA LENGKAP`, `DIVISI`, dan kolom opsional `JABATAN`, `FOTO`.
- Jangan mengisi data pribadi yang tidak ingin dipublikasikan pada kolom nama, jabatan, divisi, dan foto.

## 5. Variabel lingkungan
Isi di `.env.local` dan Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `GOOGLE_SHEET_ID`
- `GOOGLE_CLIENT_EMAIL`
- `GOOGLE_PRIVATE_KEY`

Jangan commit file rahasia atau service-account JSON.

## 6. Matriks pengujian manual

| Penguji | Beranda | Struktur | Keuangan | Tombol Edit Sheets |
|---|---|---|---|---|
| Pengunjung tanpa login | Bisa | Bisa | Ditolak ke login | Tidak ada |
| Anggota terdaftar | Bisa | Bisa | Bisa | Tidak ada |
| Admin terdaftar | Bisa | Bisa | Bisa | Ada |
| Akun Google tidak terdaftar | Bisa | Bisa | Ditolak dengan pesan email belum terdaftar | Tidak ada |

Pada halaman publik Struktur, pastikan hanya nama, jabatan, divisi, dan foto yang tampil. NIM, prodi, semester, kampus, WhatsApp, dan Instagram tidak boleh tampil.

## 7. Pengujian lokal
```bash
npm ci
npm run lint
npm run build
npm run dev
```

Uji pada layar kecil dan lebar. Setelah pengujian manual selesai, periksa deployment Vercel sebelum menggabungkan perubahan ke `main`.

## 8. Batas pengujian otomatis
GitHub Actions tidak dapat membuktikan bahwa OAuth, izin spreadsheet, role database, atau data organisasi yang sebenarnya sudah benar. Semua itu membutuhkan konfigurasi dan pengujian manual di layanan masing-masing.
