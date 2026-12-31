import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { admin } from "@/lib/supabase-admin";
import { ambilAnggota } from "@/lib/sheets";

const samar = (email) => email.replace(/^(.{2})[^@]*/, "$1***");

// NIM tidak dikirim ke browser
const kode = (nim) => createHash("sha256").update(`${process.env.SUPABASE_SECRET_KEY}:${nim}`).digest("hex").slice(0, 24);
const JEDA = 10 * 60_000;

async function kirim(form) {
  "use server";
  // Email selalu diambil dari sheet, bukan dari isian browser
  const orang = (await ambilAnggota()).find((a) => kode(a.nim) === form.get("anggota"));
  if (!orang) redirect("/daftar?gagal=1");

  const { error: gagalBuat } = await admin().auth.admin.createUser({ email: orang.email, email_confirm: true });
  if (gagalBuat && gagalBuat.code !== "email_exists") redirect("/daftar?gagal=1");

  // Satu email pemulihan per anggota tiap 10 menit
  const { data, error: gagalCek } = await admin().auth.admin.listUsers({ perPage: 1000 });
  if (gagalCek) redirect("/daftar?gagal=1");
  const akun = data.users.find((u) => u.email?.toLowerCase() === orang.email);
  if (akun?.recovery_sent_at && Date.now() - Date.parse(akun.recovery_sent_at) < JEDA) redirect("/daftar?tunggu=1");

  const origin = (await headers()).get("origin");
  const db = await createClient();
  const { error } = await db.auth.resetPasswordForEmail(orang.email, { redirectTo: `${origin}/buat-sandi` });
  if (error) redirect("/daftar?gagal=1");
  redirect(`/daftar?terkirim=${encodeURIComponent(samar(orang.email))}`);
}

export default async function Daftar({ searchParams }) {
  const { gagal, terkirim, tunggu } = await searchParams;
  const anggota = (await ambilAnggota()).sort((a, b) => a.nama.localeCompare(b.nama));

  return (
    <main className="wadah py-16">
      <form action={kirim} className="panel mx-auto max-w-md p-8">
        <span className="pita" />
        <h1 className="text-3xl font-bold">Daftar atau lupa sandi</h1>
        {terkirim && <p role="status" className="mt-4 bg-background p-3">Tautan dikirim ke {terkirim}. Periksa juga folder spam.</p>}
        {tunggu && <p role="status" className="mt-4 bg-background p-3">Tautan baru saja dikirim. Periksa email dan folder spam, atau coba lagi 10 menit lagi.</p>}
        {gagal && <p role="alert" className="mt-4 bg-merah/10 p-3">Tautan belum terkirim. Tunggu semenit lalu coba lagi.</p>}
        <label className="mt-5 block">Nama
          <select name="anggota" required defaultValue="" className="mt-1 min-h-11 w-full border border-foreground/30 bg-white px-3">
            <option value="" disabled>Pilih nama</option>
            {anggota.map((a) => <option key={a.nim} value={kode(a.nim)}>{a.nama}</option>)}
          </select>
        </label>
        <button className="tombol mt-6 w-full">Kirim tautan</button>
      </form>
    </main>
  );
}
