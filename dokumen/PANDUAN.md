# Panduan Pengerjaan Web BI Corner UNIDA Gontor

Dokumen ini menjadi acuan teknis untuk pengembangan, konfigurasi, pengujian, dan serah terima BI Corner. Isinya mengikuti kode pada branch main yang diperiksa pada 31 Desember 2026 (commit 3a5ce40). 

## 1. Gambaran aplikasi

BI Corner adalah aplikasi web organisasi dengan fungsi berikut:

- Beranda publik.
- Struktur pengurus yang dapat dilihat publik.
- Transparansi keuangan yang memerlukan login anggota terdaftar.
- Login menggunakan email dan kata sandi.
- Pendaftaran awal atau permintaan tautan pemulihan kata sandi melalui data anggota di Google Sheets.
- Halaman profil anggota yang menampilkan identitas dari Google Sheets dan menyediakan kontrol untuk mengganti foto.
- Foto profil disimpan di Supabase Storage dan dipakai kembali pada halaman Struktur.

Tidak ada halaman administrasi data anggota khusus di dalam aplikasi. Data anggota dan keuangan dibaca dari Google Sheets. Role aplikasi saat ini ditentukan dengan mencocokkan email sesi Supabase dengan kolom EMAIL dan PERAN pada tab Anggota.

Tambahan versi 2:

- Halaman Update berisi kegiatan komisariat (publik), dengan halaman detail per kegiatan.
- Admin membuat, mengedit, dan menghapus kegiatan dari web.
- Tampilan responsif dengan warna brand.

## 2. Teknologi dan struktur direktori

| Teknologi | Fungsi |
|---|---|
| Node.js 22 | Runtime pengembangan dan build |
| Next.js 16.5.3 App Router | Routing, Server Component, Server Action, rendering |
| React 19.3.1 | Antarmuka |
| Tailwind CSS 4 | Styling |
| Supabase Auth | Login email dan kata sandi serta sesi |
| Supabase Storage | Penyimpanan foto profil |
| Supabase JS dan SSR | Koneksi Supabase dan pengelolaan cookie sesi |
| Google Sheets API | Data anggota dan transparansi keuangan |
| GitHub Actions | Lint dan production build |
| Vercel | Hosting dan deployment dari branch utama |

Lokasi file penting:

| Lokasi | Fungsi |
|---|---|
| src/app/page.js | Beranda |
| src/app/struktur/page.js | Struktur pengurus publik |
| src/app/login/page.js | Login email dan kata sandi |
| src/app/daftar/page.js | Pendaftaran awal atau permintaan tautan pemulihan |
| src/app/buat-sandi/page.js | Membuat atau mengatur ulang kata sandi melalui token email |
| src/app/keuangan/page.js | Transparansi keuangan untuk anggota terdaftar |
| src/app/profil/page.js | Profil anggota |
| src/app/profil/UnggahFoto.js | Pemilihan, pemotongan, dan pengiriman foto dari browser |
| src/app/profil/actions.js | Server Action untuk validasi anggota dan upload foto |
| src/app/Navbar.js | Navigasi, status login, dan logout |
| src/lib/supabase.js | Supabase server client berbasis cookie |
| src/lib/supabase-admin.js | Supabase client dengan secret key untuk operasi server |
| src/lib/akses.js | Validasi sesi dan pencocokan email anggota |
| src/lib/sheets.js | Pembacaan data Google Sheets |
| src/lib/foto.js | Membaca daftar foto dari Supabase Storage |
| src/lib/organisasi.js | Pemetaan divisi, kelompok, dan urutan jabatan |
| src/proxy.js | Penyegaran sesi Supabase pada request |

Tambahan versi 2:

| Lokasi | Fungsi |
|---|---|
| src/app/update/page.js | Daftar kegiatan; yang terbaru sebagai highlight |
| src/app/update/kegiatan/[slug]/page.js | Detail dan dokumentasi kegiatan |
| src/app/admin/kegiatan/ | Form dan Server Action kelola kegiatan |
| src/app/struktur/KartuAnggota.js | Kartu anggota dan dialog detail di HP |
| src/components/EditorTeks.js, IsiTeks.js | Editor dan penampil teks berformat |
| src/lib/kegiatan.js | Baca data kegiatan |
| src/lib/kecilkan.js | Perkecil foto di browser |
| supabase/kegiatan.sql | Tabel dan bucket kegiatan |

Paket tambahan: react-markdown 10.1.0 dan remark-breaks 4.0.0.

## 3. Route dan hak akses

| Route | Pengunjung | Anggota terdaftar |
|---|---|---|
| / | Beranda publik | Bisa |
| /struktur | Bisa melihat struktur | Bisa |
| /login | Bisa login | Bisa |
| /daftar | Bisa meminta tautan akun/pemulihan | Bisa |
| /buat-sandi | Hanya dengan token pemulihan yang valid | Hanya dengan token pemulihan yang valid |
| /keuangan | Dialihkan ke login | Bisa jika email cocok dengan data anggota dan role tersedia |
| /profil | Dialihkan ke login | Bisa jika email cocok dengan data anggota |

Pada Navbar, tautan Keuangan dan Profil ditampilkan ketika nilai role dari ambilSesi() tersedia. Tombol Edit di Google Sheets pada halaman Keuangan hanya ditampilkan ketika nilai role sama dengan admin.

Pemeriksaan akses dilakukan di server. Menyembunyikan tautan pada Navbar bukan satu-satunya pengamanan halaman.

| Route | Pengunjung | Anggota | Admin |
|---|---|---|---|
| /update | Baca | Baca | Baca, tombol Buat kegiatan |
| /update/kegiatan/[slug] | Baca | Baca | Baca, tombol Edit |
| /admin/kegiatan | Dialihkan ke login | Dialihkan ke login | Bisa |

Setiap Server Action admin wajib memeriksa role di server.

### 3.1 Cara kerja sesi dan role saat ini

1. Supabase Auth memvalidasi email dan kata sandi.
2. src/lib/akses.js mengambil claims melalui db.auth.getClaims().
3. Email dari claims diubah menjadi huruf kecil.
4. Aplikasi membaca data anggota dari tab Anggota dan mencocokkan kolom EMAIL dengan email sesi.
5. Nilai PERAN pada baris yang cocok dibaca. Nilai admin menghasilkan role admin; nilai lain menghasilkan role anggota.
6. Jika email tidak ditemukan di data anggota, role bernilai null dan akses ke halaman keuangan ditolak.

Sumber role yang benar-benar digunakan aplikasi adalah kolom PERAN di Google Sheets, bukan app_metadata dari Supabase Auth.

## 4. Alur login, pendaftaran, dan pemulihan kata sandi

### 4.1 Login

- Form login meminta email dan kata sandi.
- src/app/login/page.js menggunakan signInWithPassword().
- Email dibersihkan dengan trim() dan diubah menjadi huruf kecil.
- Jika gagal, pengguna diarahkan ke /login?pesan=salah.
- Jika berhasil, pengguna diarahkan ke beranda (/).
- Tombol Keluar menjalankan signOut() dan mengarahkan pengguna ke /login.

### 4.2 Pendaftaran awal atau lupa kata sandi

Route /daftar menggunakan pilihan nama, bukan input email bebas.

1. Aplikasi mengambil daftar anggota dari tab Anggota.
2. Pengguna memilih nama. Form mengirim NIM.
3. Server mencari baris anggota berdasarkan NIM.
4. Email tujuan selalu diambil dari kolom EMAIL pada Google Sheets.
5. Server membuat akun Auth dengan email tersebut dan email_confirm bernilai true. Jika akun sudah ada, proses dilanjutkan.
6. Supabase mengirim tautan pemulihan ke email anggota melalui resetPasswordForEmail().
7. Pengguna membuka tautan tersebut dan menuju /buat-sandi.

Email yang dikirim ke anggota ditampilkan secara tersamar pada pesan konfirmasi. Email tidak boleh diambil dari nilai yang dikirim browser.

### 4.3 Membuat kata sandi

Route /buat-sandi membaca token_hash dari tautan pemulihan. Ketika formulir disimpan:

- Kata sandi minimal 8 karakter.
- Kedua isian harus sama.
- Server memverifikasi token dengan verifyOtp() bertipe recovery.
- Server menyimpan kata sandi melalui updateUser().
- Sesi kemudian di-sign out dan pengguna diarahkan ke /login.

Tautan yang kedaluwarsa atau sudah digunakan harus diminta ulang melalui /daftar.

### 4.4 Lupa atau ganti kata sandi

Gunakan `/daftar` (Daftar / lupa sandi). Tautan dikirim ke email anggota, lalu kata sandi baru dibuat di `/buat-sandi`. Tidak ada halaman ganti sandi terpisah.

Pembatasan percobaan login mengandalkan bawaan Supabase Auth; aplikasi tidak menambah pembatasan sendiri.

## 5. Google Sheets sebagai sumber data

Aplikasi saat ini membaca data anggota dan keuangan dari satu spreadsheet yang ID-nya berasal dari environment variable GOOGLE_SHEET_ID.

| Tab | Range | Fungsi |
|---|---|---|
| Anggota | Anggota!A1:Z998 | Data profil, struktur pengurus, dan pencocokan akun |
| Keuangan | Keuangan!A2:G | Data transparansi keuangan |

Nama tab harus tepat, termasuk huruf besar-kecil.

### 5.1 Header tab Anggota

Kode profil dan pencocokan akun menggunakan kolom berikut:

| Header | Kegunaan |
|---|---|
| NIM | Identitas anggota dan nama file foto |
| NAMA LENGKAP | Nama anggota |
| PRODI | Program studi |
| SEMESTER | Semester |
| KAMPUS | Kampus |
| DIVISI | Pemetaan kelompok dan jabatan |
| NO WHATSAPP | Nomor WhatsApp |
| LINK INSTAGRAM | Tautan Instagram |
| EMAIL | Kunci pencocokan akun login |
| PERAN | Role aplikasi; nilai admin dikenali sebagai admin, nilai lainnya menjadi anggota |

Kolom NIM, NAMA LENGKAP, dan EMAIL harus terisi untuk baris yang akan digunakan oleh ambilAnggota(). Baris yang tidak memiliki salah satu data tersebut tidak dimasukkan ke hasil fungsi.

Untuk halaman Struktur:
- NAMA LENGKAP dan DIVISI merupakan header wajib.
- NIM, PRODI, SEMESTER, dan LINK INSTAGRAM digunakan jika tersedia.
- FOTO bersifat opsional dan dapat berisi URL https atau link Google Drive dalam format yang dikenali fungsi linkFoto().
- Jika foto Supabase untuk NIM tersedia, foto Supabase diprioritaskan; jika tidak, aplikasi memakai nilai FOTO dari sheet.
- Nilai DIVISI dipetakan melalui src/lib/organisasi.js. Kolom JABATAN tidak dipakai oleh ambilStruktur() saat ini.

Jangan mengganti nama header, nama tab, atau memindahkan kolom tanpa menguji pembacaan aplikasi.

### 5.2 Header tab Keuangan

Range yang dibaca adalah Keuangan!A2:G. Urutan kolom:

| Kolom | Isi |
|---|---|
| A | No |
| B | Nama Acara |
| C | Uang Terpakai |
| D | Budget dari BAK |
| E | Persentase Terpakai |
| F | Sisa |
| G | Status |

Aplikasi menghitung ulang total terpakai, total budget, persentase, dan sisa dari kolom uang terpakai dan budget. Nilai persentase dan sisa yang sudah tertulis di sheet tidak menjadi hasil utama perhitungan halaman.

### 5.3 Pemetaan organisasi

[src/lib/organisasi.js] menggunakan nilai kolom DIVISI berikut:

| Nilai DIVISI | Kelompok tampilan | Jabatan tampilan |
|---|---|---|
| CHAIRPERSON | BPH | Chairperson |
| VICE CHAIRPERSON | BPH | Vice Chairperson |
| GENERAL SECRETARY | BPH | General Secretary |
| TREASURER | BPH | Treasurer |
| MANAGEMENT ORGANIZER | BPH | Management Organizer |
| PUBLIC RELATION | Public Relation | Anggota |
| EVENT ORGANIZER | Event Organizer | Anggota |
| PDD | Publication Documentation & Design | Anggota |

Nilai yang tidak dikenali masuk ke kelompok Lainnya. Urutan tampilan ditetapkan oleh konstanta URUTAN pada file yang sama.

### 5.4 Izin service account Google

Bagikan spreadsheet kepada email service account pada GOOGLE_CLIENT_EMAIL minimal sebagai Viewer agar server dapat membaca data. Jangan menjadikan spreadsheet publik sebagai cara memperbaiki masalah koneksi atau izin.

Jika pengelola perlu mengedit spreadsheet, izin Editor harus diberikan secara terpisah melalui Google Sheets. Role admin pada aplikasi tidak otomatis mengubah izin Google Drive.

## 6. Profil dan foto anggota

### 6.1 Data halaman profil

Route /profil mencari anggota berdasarkan email sesi yang cocok dengan kolom EMAIL. Data yang ditampilkan:

- Nama lengkap
- NIM
- Divisi
- Program studi
- Semester
- Kampus
- Email
- WhatsApp
- Tautan Instagram, jika tersedia

Data profil dibaca dari Google Sheets. Halaman profil saat ini belum menyediakan form untuk mengedit data tersebut. Pengelola memperbarui informasi melalui spreadsheet.

### 6.2 Alur pemrosesan foto di browser

src/app/profil/UnggahFoto.js:
1. Pengguna memilih file gambar.
2. Browser membaca gambar menggunakan createImageBitmap().
3. Gambar dipotong dari tengah dengan rasio 4:5.
4. Canvas mengubah gambar menjadi JPEG 600 × 750 dengan kualitas 0,85.
5. Hasil JPEG dibatasi hingga 900.000 byte.
6. FormData dikirim ke Server Action unggahFoto().
7. Antarmuka menampilkan status proses dan memanggil penyegaran halaman jika hasil dinilai berhasil.

### 6.3 Lokasi penyimpanan Supabase

Konfigurasi kode saat ini mengharapkan:

- Nama bucket: foto
- Folder di dalam bucket: foto
- Path file: foto/NIM.jpg

Contoh struktur:

~~~text
Bucket: foto
└── foto/
    ├── 452024611066.jpg
    └── 452024611067.jpg
~~~

src/app/profil/actions.js menggunakan Supabase Admin client dan mengunggah file ke path foto/NIM.jpg. NIM tidak diambil dari input browser; server mencarinya dari data anggota yang emailnya cocok dengan sesi login.

src/lib/foto.js membaca daftar objek dengan bucket.list("foto"), membuat URL publik dengan path foto/nama-file, lalu membentuk peta NIM ke URL. Halaman Profil dan Struktur menggunakan peta ini untuk menampilkan foto. Bucket perlu disetel Public karena implementasi pembacaan memakai getPublicUrl(). Jangan mengaktifkan public bucket untuk dokumen privat; bucket ini hanya untuk foto yang memang boleh dilihat publik.

SUPABASE_SECRET_KEY digunakan hanya di kode server melalui src/lib/supabase-admin.js. Jangan menambahkan secret key ke variabel NEXT_PUBLIC_ atau mengimpornya ke komponen client.

### 6.4 Hasil unggahan

`unggahFoto()` mengembalikan `true` bila berhasil dan `false` bila gagal. Kesalahan Storage dicatat dengan awalan `[FOTO]`. Setelah berhasil, `/profil` dan `/struktur` direvalidasi.

### 6.5 Keamanan dan batasan foto

- Batas ukuran keluaran di browser adalah 900.000 byte.
- Server memeriksa ukuran file dan dua byte awal JPEG.
- Pemeriksaan dua byte awal bukan validasi penuh terhadap format gambar. Validasi isi file yang lebih kuat perlu dipertimbangkan.
- Penyimpanan menggunakan NIM sebagai bagian nama path. Pastikan data NIM tidak kosong dan unik pada tab Anggota.
- Foto Supabase digunakan oleh halaman Struktur publik. Saat ini halaman Struktur juga menampilkan NIM, program studi, semester, serta tautan Instagram. Tinjau kembali apakah semua informasi tersebut memang boleh dipublikasikan.

### 6.6 Kegiatan komisariat

- Data di tabel Supabase `kegiatan` (slug, judul, tanggal, ringkasan, isi, sampul, foto). RLS aktif tanpa policy; akses hanya dari server.
- Foto di bucket publik `kegiatan`, path `slug/uuid.jpg`. Jangan unggah foto yang tidak boleh publik.
- Foto diperkecil ke sisi terpanjang 1200 px. Total per simpan maksimal 3,5 MB; batas Server Action 4 MB di next.config.mjs.
- Kolom isi memakai Markdown (tebal, miring, subjudul, poin, nomor, kutipan, tautan). HTML mentah dan gambar di dalam teks tidak ditampilkan.
- Slug dibuat sekali; mengganti judul tidak mengubah alamat halaman.

### 6.7 Desain

| Token | Nilai |
|---|---|
| foreground | #003049 |
| background | #fdf0d5 |
| biru | #669bbc (tidak untuk teks kecil) |
| merah | #c1121f |
| marun | #780000 |

- Paragraf Quicksand, judul Montserrat (pengganti Mont).
- HP: menu di bar bawah, struktur 3 kolom (ketuk untuk detail), profil satu kolom.
- Layar lebar: kolom struktur bertambah mengikuti lebar layar.
- Beranda hanya berisi judul, tanpa tombol.
- Hindari teks penjelas kecil yang tidak perlu.

### 6.8 Rencana berikutnya (belum dibuat)

1. Postingan artikel Kompasiana dan prestasi oleh anggota. Harus disetujui admin; anggota hanya mengedit miliknya; edit mengembalikan status ke Menunggu. Disimpan di Supabase.
2. Preview artikel: hanya https kompasiana.com (termasuk setelah redirect), diambil sekali saat diposting, dengan isian manual bila gagal.
3. Tab Artikel dan Prestasi di profil.
4. Konten beranda dari kegiatan, artikel, dan prestasi.

## 7. Pengelolaan akun

- Anggota baru: tambahkan baris di tab Anggota, lalu anggota mendaftar sendiri lewat `/daftar`.
- Peran: ubah kolom PERAN (`admin` atau `anggota`).
- Anggota keluar: hapus barisnya agar akses hilang; akun di Supabase Authentication dapat dihapus manual.

## 8. Environment variables

Variabel yang digunakan pada aplikasi:

| Variabel | Fungsi |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | URL project Supabase |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Publishable key untuk client Supabase |
| SUPABASE_SECRET_KEY | Secret key khusus server untuk operasi Admin dan Storage |
| GOOGLE_SHEET_ID | ID spreadsheet yang berisi tab Anggota dan Keuangan |
| GOOGLE_CLIENT_EMAIL | Email service account Google |
| GOOGLE_PRIVATE_KEY | Private key service account Google |

Untuk pengembangan lokal, simpan nilai tersebut di .env.local. Untuk Vercel, masukkan pada Environment Variables sesuai environment yang digunakan dan redeploy setelah mengubah nilainya.

GOOGLE_PRIVATE_KEY dapat disimpan dengan newline asli atau karakter \n; kode mengubah karakter \n menjadi newline.

Jangan commit file .env.local, file kredensial JSON, private key, token, atau secret key ke GitHub. NEXT_PUBLIC_ hanya digunakan untuk nilai yang memang boleh dikirim ke browser. SUPABASE_SECRET_KEY harus tetap berada di server.

## 9. Pengembangan dan deployment

Proyek Supabase baru: jalankan supabase/kegiatan.sql di SQL Editor dan buat bucket publik `foto`.

Dari root repository:

~~~bash
npm ci
npm run dev
~~~

Pemeriksaan kualitas:

~~~bash
npm run lint
npm run build
~~~

GitHub Actions pada .github/workflows/ci.yml menjalankan:
1. Checkout repository.
2. Setup Node.js 22.
3. npm ci.
4. npm run lint.
5. npm run build.

Workflow berjalan pada push ke main dan migration/google-auth-sheets serta pull request ke main. Push ke main terhubung dengan deployment Vercel.

Semua perubahan rutin mengikuti keputusan pengelola untuk langsung bekerja pada branch main. Jangan membuat branch tambahan tanpa instruksi baru.

~~~bash
git pull origin main
npm ci
npm run lint
npm run build
git add .
git commit -m "Deskripsi perubahan"
git push origin main
~~~

Build yang berhasil tidak membuktikan integrasi Supabase Auth, Storage, dan Google Sheets bekerja dengan kredensial produksi. Setelah deployment, uji route dan alur yang berubah melalui domain produksi.

## 10. Diagnosis masalah umum

| Gejala atau pesan | Pemeriksaan awal |
|---|---|
| ECONNRESET saat membaca sheets.googleapis.com | Koneksi keluar dari mesin/server ke Google API, kestabilan jaringan, DNS, proxy, dan ulangi request |
| 403 dari Google Sheets | Akses service account pada spreadsheet dan API yang diaktifkan |
| 404 dari Google Sheets | GOOGLE_SHEET_ID atau nama tab salah |
| Header tidak ditemukan | Ejaan dan nama header pada baris pertama |
| [FOTO] fetch failed saat list Storage | URL project, SUPABASE_SECRET_KEY, koneksi ke Storage, dan nama bucket |
| Unggah foto gagal | Cari log `[FOTO]`; periksa bucket dan SUPABASE_SECRET_KEY |
| Foto tersimpan tetapi tidak tampil | Pastikan objek berada di foto/NIM.jpg, bucket Public, dan list membaca folder foto |
| Pengguna login tetapi role kosong | Bandingkan email claims dengan kolom EMAIL dan pastikan kolom PERAN benar |
| Navbar lambat atau profil gagal dimuat | ambilSesi() mengambil data anggota dari Google Sheets; kegagalan Sheets dapat memperlambat atau menggagalkan proses tersebut |

Catatan log pengembangan:
- Pesan Next.js mengenai allowedDevOrigins berhubungan dengan origin pada development server. Itu bukan perbaikan untuk ECONNRESET ke Google Sheets atau Supabase.
- DeprecationWarning zlib.bytesRead berasal dari dependency/runtime dan bukan bukti kegagalan upload foto.
- HTTP 200 pada GET halaman berarti halaman dapat dirender; tidak menjamin operasi Server Action atau Storage sukses.

Jangan membagikan isi environment, token, header Authorization, atau kredensial service account saat mengirim log untuk diagnosis.

## 11. Riwayat perubahan sejak panduan sebelumnya

Panduan sebelumnya dibuat sebelum peralihan autentikasi, pemusatan spreadsheet, serta penambahan profil dan foto. Perubahan berikut dirangkum dari riwayat commit branch main:

| Commit | Ringkasan perubahan |
|---|---|
| ac043d8 | Perombakan UI: Navbar memakai NavLink dengan penanda halaman aktif, tampilan transparansi keuangan diperbarui, serta ditambahkan error boundary dan komponen tampilan. |
| 2d8bb1f | Perubahan besar pada struktur dan pengelolaan akun: alur mulai beralih dari role berbasis tabel akses/trigger ke data anggota, penambahan script sinkronisasi akun, dan perubahan tampilan Struktur. SQL pendaftaran otomatis lama dihapus. |
| d518ac0, 2e9bd7f | Peralihan login dari Google OAuth ke email dan kata sandi; penambahan alur pendaftaran/pemulihan dan pembuatan kata sandi; route callback OAuth dihapus. |
| d9c6262 | Pembersihan dokumen lama yang sudah tidak sesuai dengan perubahan implementasi. |
| e188ef9, 83cff87, e4b9776 | Penyesuaian redirect setelah login dan penyederhanaan konten/tampilan beranda. |
| 9b2e377 | Penambahan halaman Profil, menu Profil untuk anggota, dan integrasi awal foto profil dengan halaman Struktur. |
| 60472a2 | Perubahan pengolahan foto di browser, path penyimpanan ke folder foto, dan pembacaan foto dari folder tersebut. Dependency @supabase/server juga ditambahkan. Server Action pada commit ini tidak mengembalikan status upload. |
| 30f394f | Redirect login diarahkan ke beranda. |
| d9b0f7f | Penambahan tautan Beranda pada navigasi serta penyesuaian status upload foto. |
| 8987ee2 | Reload halaman diberi jeda setelah status yang dianggap berhasil. |
| e98a69e | Favicon diperbarui. |

Perubahan arsitektur yang perlu diingat:
- Google OAuth dan callback aplikasi bukan lagi alur login yang digunakan. Login sekarang memakai email dan kata sandi.
- Sumber data struktur dan keuangan sekarang dibaca dari satu spreadsheet melalui GOOGLE_SHEET_ID, dengan tab Anggota dan Keuangan.
- Role aplikasi sekarang dibaca dari kolom PERAN pada tab Anggota.
- Unggah foto sudah diperbaiki dan sisa alur login NIM sudah dihapus (commit 1388cb4).

Perubahan versi 2:

| Commit | Ringkasan |
|---|---|
| ae2f03c, 38256ba | Tampilan responsif, warna brand, perbaikan layout |
| 25f6806 | Halaman Update dan kegiatan |
| 3a5ce40 | Format teks detail kegiatan |

## 12. Keamanan, privasi, dan serah terima

- Akun GitHub, Vercel, Supabase, Google Cloud, dan spreadsheet harus berada di bawah kendali organisasi.
- Perubahan role dilakukan melalui sumber role yang benar-benar digunakan aplikasi, yaitu kolom PERAN pada tab Anggota, sampai mekanisme autentikasi disatukan.
- Berikan akses Editor Google Sheets hanya kepada pengelola yang memerlukan.
- Rotasi kredensial jika secret terpapar atau akses pengurus lama dicabut.
- Backup spreadsheet sebelum perubahan header, atau penghapusan anggota.
- Tinjau informasi yang terlihat publik pada halaman Struktur, terutama NIM dan data akademik.
- Jangan menghapus bucket, objek Storage, akun Auth, tabel, atau konfigurasi produksi tanpa pemeriksaan dampak.

## 13. Referensi

- Repository: https://github.com/xygritte/genbi-corner
- Panduan ini: dokumen/PANDUAN.md
- Next.js App Router: https://nextjs.org/docs/app
- Supabase Auth: https://supabase.com/docs/guides/auth
- Supabase Storage: https://supabase.com/docs/guides/storage
- Google Sheets API: https://developers.google.com/sheets/api
- Vercel: https://vercel.com/docs
