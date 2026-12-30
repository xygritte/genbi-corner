-- BI Corner: pendaftaran otomatis pengguna Google.
-- Jalankan satu kali di Supabase Dashboard > SQL Editor.
-- Setiap akun Auth baru memperoleh role 'anggota'; role admin yang sudah ada tidak ditimpa.

create table if not exists public.akses (
  email text primary key check (email = lower(email)),
  role text not null default 'anggota'
    check (role in ('admin', 'anggota'))
);

alter table public.akses enable row level security;

-- Browser hanya boleh membaca role milik akun yang sedang login.
-- Tidak ada izin INSERT/UPDATE/DELETE langsung dari client.
revoke all on table public.akses from anon, authenticated;
grant select on table public.akses to authenticated;

drop policy if exists akses_baca_role_sendiri on public.akses;
create policy akses_baca_role_sendiri
on public.akses
for select
to authenticated
using (email = lower((select auth.jwt() ->> 'email')));

-- Fungsi yang dipanggil oleh src/lib/akses.js.
-- SECURITY INVOKER memastikan RLS di atas tetap berlaku.
create or replace function public.peran_saya()
returns text
language sql
stable
security invoker
set search_path = ''
as $$
  select a.role
  from public.akses as a
  where a.email = lower((select auth.jwt() ->> 'email'))
  limit 1;
$$;

revoke all on function public.peran_saya() from public, anon;
grant execute on function public.peran_saya() to authenticated;

-- Fungsi trigger ditempatkan di schema private, tidak diekspos ke Data API.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null and btrim(new.email) <> '' then
    insert into public.akses (email, role)
    values (lower(btrim(new.email)), 'anggota')
    on conflict (email) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user()
from public, anon, authenticated;

drop trigger if exists on_auth_user_created_bi_corner on auth.users;

create trigger on_auth_user_created_bi_corner
after insert on auth.users
for each row
execute function private.handle_new_auth_user();

-- Akun Auth yang sudah ada sebelum trigger dipasang juga diberi akses anggota
-- bila belum ada di tabel akses. Role admin/anggota yang sudah tercatat tidak berubah.
insert into public.akses (email, role)
select lower(btrim(u.email)), 'anggota'
from auth.users as u
where u.email is not null
  and btrim(u.email) <> ''
on conflict (email) do nothing;

-- Verifikasi ringkas: jumlah akun akses per role.
select role, count(*) as jumlah_akun
from public.akses
group by role
order by role;
