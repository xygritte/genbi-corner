# Tahap 1-2: satu spreadsheet dan login NIM

1. **Spreadsheet** (yang dipakai `GOOGLE_SHEET_ID`): salin data struktur ke tab `Anggota`, tambahkan kolom `TANGGAL LAHIR` (DD/MM/YYYY) dan, bila perlu, `JABATAN` (isi `Koordinator`). Tab `Keuangan` tetap. Akses **Restricted**.
2. **SQL Editor Supabase**, jalankan:

```sql
create table public.percobaan_login (
  nim text primary key, jumlah int not null default 0, mulai timestamptz not null default now()
);
alter table public.percobaan_login enable row level security;

create function public.coba_login(p_nim text) returns boolean
language sql security definer set search_path = '' as $$
  insert into public.percobaan_login as p (nim, jumlah) values (p_nim, 1)
  on conflict (nim) do update set
    jumlah = case when p.mulai < now() - interval '15 minutes' then 1 else p.jumlah + 1 end,
    mulai = case when p.mulai < now() - interval '15 minutes' then now() else p.mulai end
  returning jumlah <= 5
$$;
revoke execute on function public.coba_login(text) from public, anon, authenticated;
grant execute on function public.coba_login(text) to service_role;
grant all on public.percobaan_login to service_role;
```

3. **Supabase Auth:** aktifkan provider **Email**, matikan **Google**, matikan **Allow new users to sign up**.
4. **Secret key** (`sb_secret_...`): tambahkan `SUPABASE_SECRET_KEY` di `.env.local` dan Vercel (tipe Secret). Jangan beri awalan `NEXT_PUBLIC_`.
5. Ekstrak zip ke proyek, lalu **hapus folder `src/app/auth`**.
6. Buat akun: `node --env-file=.env.local scripts/sinkron-akun.mjs`. Jalankan lagi setiap data anggota berubah.
   Lupa sandi: tambahkan `--reset NIM`.
7. Tes (`npm run lint`, `npm run build`, `npm run dev`), lalu push.
