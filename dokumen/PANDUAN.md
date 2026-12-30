# Panduan Pengerjaan Web BI Corner UNIDA Gontor

Dokumen ini menjadi acuan teknis untuk pengembangan, konfigurasi, pengujian, dan serah terima BI Corner. Isinya mengikuti kode pada branch main yang diperiksa pada 31 Desember 2026. Bagian **Status dan keterbatasan implementasi** membedakan fitur yang sudah tersedia dari alur yang masih memiliki masalah.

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
| src/app/ganti-sandi/page.js | Halaman penggantian kata sandi setelah login; saat ini belum berfungsi karena kontrak data sesi tidak menyediakan ID pengguna |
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
| scripts/sinkron-akun.mjs | Sinkronisasi akun Auth berdasarkan data anggota dan tanggal lahir |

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
| /ganti-sandi | Dialihkan ke login | Saat ini tidak dapat digunakan karena masalah data sesi |

Pada Navbar, tautan Keuangan dan Profil ditampilkan ketika nilai role dari ambilSesi() tersedia. Tombol Edit di Google Sheets pada halaman Keuangan hanya ditampilkan ketika nilai role sama dengan admin.

Pemeriksaan akses dilakukan di server. Menyembunyikan tautan pada Navbar bukan satu-satunya pengamanan halaman.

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

### 4.4 Ketidaksesuaian sinkronisasi akun yang harus diselesaikan

Ada dua mekanisme akun yang saat ini belum konsisten:

- Route /daftar membuat akun menggunakan email asli dari kolom EMAIL.
- scripts/sinkron-akun.mjs membuat akun menggunakan email sintetis dengan format NIM@anggota.bicorner.id.
- src/lib/akses.js hanya mencocokkan email sesi dengan kolom EMAIL pada Google Sheets.

Akibatnya, akun yang dibuat oleh scripts/sinkron-akun.mjs tidak akan memperoleh role aplikasi apabila nilai EMAIL pada sheet tidak sama dengan email sintetis tersebut. Selain itu, scripts/sinkron-akun.mjs menulis role ke app_metadata, sedangkan aplikasi membaca role dari kolom PERAN pada sheet. Tentukan satu skema identitas akun sebelum menjalankan sinkronisasi massal atau mengubah data email.

### 4.5 Penggantian kata sandi setelah login

Route /ganti-sandi saat ini membaca properti id dari ambilSesi(). Namun ambilSesi() hanya mengembalikan email, role, dan nama. Properti id tidak tersedia, sehingga halaman dan Server Action akan mengarahkan pengguna ke /login. Jangan menganggap fitur penggantian kata sandi setelah login sudah berfungsi. Pemulihan kata sandi melalui email pada /daftar dan /buat-sandi merupakan alur yang tersedia di kode saat ini.

### 4.6 Pembatasan percobaan login

Login pada src/app/login/page.js saat ini langsung memanggil signInWithPassword(). Tidak ada pemanggilan fungsi pembatasan percobaan login di alur tersebut. Script sinkronisasi mencoba menghapus baris percobaan_login ketika opsi --reset digunakan, tetapi hal ini tidak berarti pembatasan percobaan login sudah aktif. Jangan mengandalkan rate limiting berbasis NIM sampai implementasinya benar-benar terhubung dan diuji.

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

Untuk scripts/sinkron-akun.mjs, tab Anggota juga harus memiliki:
- TANGGAL LAHIR, dengan format DD/MM/YYYY atau nilai tanggal numerik Google Sheets.
- Kolom DIVISI.
- Kolom JABATAN dibaca oleh script untuk menentukan metadata koordinator, meskipun tidak dipakai oleh pemetaan tampilan Struktur.

Jangan mengganti nama header, nama tab, atau memindahkan kolom tanpa menguji pembacaan aplikasi dan script sinkronisasi.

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

### 6.4 Masalah upload yang diketahui pada kode saat ini

**Fitur upload belum dapat dianggap berfungsi atau terverifikasi.** Ada dua kesalahan nyata pada implementasi branch main yang diperiksa:

1. src/app/profil/actions.js melakukan pemanggilan upload, tetapi tidak memeriksa atau menangani nilai error dan tidak mengembalikan true/false. Fungsi berakhir tanpa return, sehingga hasilnya undefined. Pemanggilan revalidatePath juga diimpor tetapi tidak dijalankan.
2. src/app/profil/UnggahFoto.js memeriksa if (!berhasil), tetapi cabang tersebut justru menampilkan pesan berhasil dan melakukan reload. Karena Server Action saat ini mengembalikan undefined, kondisi tersebut selalu masuk ke cabang yang salah, bahkan jika Storage mengembalikan error.

Konsekuensi:
- Pesan "Berhasil mengunggah foto" bukan bukti bahwa file benar-benar tersimpan.
- Kesalahan dari Storage tidak ditampilkan secara akurat di UI.
- Halaman tidak memperoleh revalidasi melalui Server Action.
- Status unggahan perlu diperbaiki pada kedua file sebelum fitur dinyatakan selesai.

Alur yang benar setelah perbaikan harus memeriksa error dari Storage, mengembalikan boolean secara eksplisit, menjalankan revalidatePath untuk /profil dan /struktur setelah upload sukses, serta membuat komponen client memperlakukan true sebagai berhasil dan false sebagai gagal.

### 6.5 Keamanan dan batasan foto

- Batas ukuran keluaran di browser adalah 900.000 byte.
- Server memeriksa ukuran file dan dua byte awal JPEG.
- Pemeriksaan dua byte awal bukan validasi penuh terhadap format gambar. Validasi isi file yang lebih kuat perlu dipertimbangkan.
- Penyimpanan menggunakan NIM sebagai bagian nama path. Pastikan data NIM tidak kosong dan unik pada tab Anggota.
- Foto Supabase digunakan oleh halaman Struktur publik. Saat ini halaman Struktur juga menampilkan NIM, program studi, semester, serta tautan Instagram. Tinjau kembali apakah semua informasi tersebut memang boleh dipublikasikan.

## 7. Sinkronisasi akun anggota

Script scripts/sinkron-akun.mjs dijalankan dari root proyek:

~~~bash
node --env-file=.env.local scripts/sinkron-akun.mjs
~~~

Script membaca tab Anggota dan mensyaratkan header NIM, NAMA LENGKAP, DIVISI, dan TANGGAL LAHIR.

Perilaku script:
- Membentuk email Auth sintetis NIM@anggota.bicorner.id.
- Menggunakan tanggal lahir dalam format DDMMYYYY sebagai kata sandi awal.
- Mengisi app_metadata berisi NIM, divisi, nama, peran, dan wajib_ganti.
- Peran metadata diset menjadi bph, koordinator, atau anggota.
- Opsi --reset NIM mengatur ulang kata sandi anggota berdasarkan tanggal lahir dan menghapus catatan percobaan_login untuk NIM tersebut.
- Akun dengan domain @anggota.bicorner.id yang tidak ditemukan pada daftar anggota akan dinonaktifkan dengan ban_duration yang sangat panjang.

Contoh reset:

~~~bash
node --env-file=.env.local scripts/sinkron-akun.mjs --reset 452024611066
~~~

**Peringatan:** jangan menjalankan script pada data produksi yang belum lengkap. Jika spreadsheet sementara kosong, terpotong, atau hanya berisi sebagian anggota, akun lain dengan domain sintetis dapat dinonaktifkan. Lakukan backup dan pastikan daftar anggota lengkap sebelum menjalankannya.

Script ini juga belum konsisten dengan mekanisme login berbasis kolom EMAIL dan PERAN yang dipakai src/lib/akses.js. Selesaikan ketidaksesuaian tersebut sebelum menjadikannya prosedur operasional rutin.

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
| Upload foto tidak memberikan hasil | Periksa Server Action, return value, dan error Storage; UI saat ini memiliki kondisi berhasil/gagal yang terbalik |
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
- Script sinkronisasi akun menghasilkan email sintetis berbasis NIM, tetapi route login dan ambilSesi menggunakan email yang cocok dengan kolom EMAIL. Ketidaksesuaian ini masih perlu diselesaikan.
- Fitur Profil dan foto sudah masuk ke kode, tetapi Server Action upload foto masih memiliki masalah return value dan penanganan error seperti dijelaskan pada bagian 6.4.

Snapshot branch main yang menjadi dasar panduan ini sebelum pembaruan dokumentasi: e98a69e5c738770ee78a9c3f6b7f4f5ad9eebc5e.

## 12. Keamanan, privasi, dan serah terima

- Akun GitHub, Vercel, Supabase, Google Cloud, dan spreadsheet harus berada di bawah kendali organisasi.
- Perubahan role dilakukan melalui sumber role yang benar-benar digunakan aplikasi, yaitu kolom PERAN pada tab Anggota, sampai mekanisme autentikasi disatukan.
- Berikan akses Editor Google Sheets hanya kepada pengelola yang memerlukan.
- Rotasi kredensial jika secret terpapar atau akses pengurus lama dicabut.
- Backup spreadsheet sebelum perubahan header, penghapusan anggota, atau sinkronisasi massal.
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
