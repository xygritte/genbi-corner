import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/akses";
import { createClient } from "@/lib/supabase";
import { admin } from "@/lib/supabase-admin";

async function simpan(form) {
  "use server";
  const { id } = await ambilSesi();
  if (!id) redirect("/login");
  const sandi = String(form.get("sandi"));
  if (sandi.length < 8 || /^\d+$/.test(sandi) || sandi !== form.get("ulang")) redirect("/ganti-sandi?gagal=1");

  const { error } = await admin().auth.admin.updateUserById(id, {
    password: sandi,
    app_metadata: { wajib_ganti: false },
  });
  if (error) redirect("/ganti-sandi?gagal=1");
  await (await createClient()).auth.signOut();
  redirect("/login?pesan=diganti");
}

const kolom = "mt-1 min-h-11 w-full rounded-lg border border-foreground/30 px-3";

export default async function GantiSandi({ searchParams }) {
  if (!(await ambilSesi()).id) redirect("/login");
  const { gagal } = await searchParams;
  return (
    <main className="wadah py-16">
      <form action={simpan} className="panel mx-auto max-w-md p-8">
        <span className="pita" />
        <h1 className="text-3xl font-bold">Ganti kata sandi</h1>
        <p className="mt-2 text-foreground/70">Minimal 8 karakter dan tidak boleh angka semua.</p>
        {gagal && <p role="alert" className="mt-4 rounded-lg bg-merah/10 p-3">Belum tersimpan. Periksa syarat dan pastikan kedua isian sama.</p>}
        <label className="mt-5 block">Kata sandi baru
          <input name="sandi" type="password" autoComplete="new-password" minLength={8} required className={kolom} />
        </label>
        <label className="mt-4 block">Ulangi
          <input name="ulang" type="password" autoComplete="new-password" required className={kolom} />
        </label>
        <button className="tombol mt-6 w-full">Simpan</button>
      </form>
    </main>
  );
}
